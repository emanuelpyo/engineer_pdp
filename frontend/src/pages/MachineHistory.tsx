import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Modal from '../components/Modal';

type Log = {
  id: string;
  machine: { code: string; name: string };
  date: string;
  category: string;
  issue: string;
  action: string;
  downtime: number;
  technician: string;
  status: string;
};

const generateLogId = () =>
  `BD-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 100000)).padStart(5, '0')}`;

const MachineHistory: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);

  const canEdit = user?.roles.includes('Admin') || user?.roles.includes('Editor');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    id: '',
    machine_id: 0,
    date: '',
    category: '',
    issue: '',
    action: '',
    downtime: 0,
    technician: '',
    status: 'Closed' as const,
  });
  const [deleteTarget, setDeleteTarget] = useState<Log | null>(null);

  const openCreate = () => {
    setForm((current) => ({ ...current, id: generateLogId() }));
    setModalOpen(true);
  };

  const { data: machineData } = useQuery<{ id: number; code: string }>(
    ['machine-by-code', code],
    async () => {
      const res = await api.get('/machines', { params: { search: code, per_page: 100 } });
      const m = res.data.data.find((x: any) => x.code === code);
      if (!m) throw new Error('Machine not found');
      return m;
    },
    { enabled: !!code }
  );

  const { data, isLoading } = useQuery<{ data: Log[]; meta: any }>(
    ['logs-for-machine', code, page],
    () => api.get('/logs', { params: { machine_code: code, page } }).then((r) => r.data),
    { enabled: !!code }
  );

  const createMutation = useMutation({
    mutationFn: (payload: typeof form) => api.post('/logs', payload),
    onSuccess: () => {
      queryClient.invalidateQueries(['logs-for-machine', code]);
      queryClient.invalidateQueries(['logs']);
      setModalOpen(false);
      setForm({ ...form, id: generateLogId() });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/logs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['logs-for-machine', code]);
      queryClient.invalidateQueries(['logs']);
      setDeleteTarget(null);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (machineData) {
      createMutation.mutate({ ...form, machine_id: machineData.id });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <button onClick={() => navigate('/machines')} className="text-blue-600 hover:underline">
            ← Back to Machines
          </button>
          <h1 className="text-2xl font-bold mt-2">
            History: {code} {machineData?.code && `– ${machineData.code}`}
          </h1>
        </div>
        {canEdit && (
          <button onClick={openCreate} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            + Add Log
          </button>
        )}
      </div>

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3 text-left">ID</th>
              <th className="p-3 text-left">Date</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-left">Issue / Action</th>
              <th className="p-3 text-right">Downtime</th>
              <th className="p-3 text-left">Technician</th>
              <th className="p-3 text-left">Status</th>
              {canEdit && <th className="p-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading && <tr><td colSpan={8} className="p-4 text-center">Loading…</td></tr>}
            {!isLoading && data?.data.length === 0 && (
              <tr><td colSpan={8} className="p-4 text-center text-gray-500">No breakdown logs for this machine.</td></tr>
            )}
            {data?.data.map((log) => (
              <tr key={log.id} className="hover:bg-gray-50">
                <td className="p-3 font-mono">{log.id}</td>
                <td className="p-3">{log.date}</td>
                <td className="p-3">{log.category}</td>
                <td className="p-3 max-w-xs">
                  <p>{log.issue}</p>
                  <p className="text-xs text-gray-500">Action: {log.action}</p>
                </td>
                <td className="p-3 text-right font-mono">{Number(log.downtime).toFixed(1)}h</td>
                <td className="p-3">{log.technician}</td>
                <td className="p-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      log.status === 'Closed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : log.status === 'Monitoring'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {log.status}
                  </span>
                </td>
                {canEdit && (
                  <td className="p-3 text-right">
                    <button onClick={() => setDeleteTarget(log)} className="text-red-600 hover:underline">
                      Delete
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {data?.meta && (
        <div className="flex items-center justify-between text-sm">
          <span>
            Page {data.meta.current_page} of {data.meta.last_page}
          </span>
          <div className="space-x-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="px-3 py-1 border rounded disabled:opacity-50">
              Prev
            </button>
            <button
              disabled={page >= data.meta.last_page}
              onClick={() => setPage((p) => p + 1)}
              className="px-3 py-1 border rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Add log modal */}
      <Modal open={modalOpen} title={`Add Log to ${code}`} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">ID</label>
            <input
              type="text"
              required
              value={form.id}
              onChange={(e) => setForm({ ...form, id: e.target.value })}
              className="w-full border rounded p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Date</label>
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full border rounded p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <input
              type="text"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full border rounded p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Issue</label>
            <textarea
              required
              value={form.issue}
              onChange={(e) => setForm({ ...form, issue: e.target.value })}
              className="w-full border rounded p-2"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Action</label>
            <textarea
              required
              value={form.action}
              onChange={(e) => setForm({ ...form, action: e.target.value })}
              className="w-full border rounded p-2"
              rows={2}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Downtime (hours)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              required
              value={form.downtime}
              onChange={(e) => setForm({ ...form, downtime: parseFloat(e.target.value) })}
              className="w-full border rounded p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Technician</label>
            <input
              type="text"
              required
              value={form.technician}
              onChange={(e) => setForm({ ...form, technician: e.target.value })}
              className="w-full border rounded p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select
              required
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value as any })}
              className="w-full border rounded p-2"
            >
              <option value="Closed">Closed</option>
              <option value="Monitoring">Monitoring</option>
              <option value="In Progress">In Progress</option>
            </select>
          </div>
          <div className="flex justify-end space-x-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 border rounded">
              Cancel
            </button>
            <button type="submit" disabled={createMutation.isLoading} className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50">
              Add
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal open={!!deleteTarget} title="Delete Log" onClose={() => setDeleteTarget(null)}>
        <p>Are you sure you want to delete log {deleteTarget?.id}?</p>
        <div className="flex justify-end space-x-2 mt-4">
          <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 border rounded">
            Cancel
          </button>
          <button
            onClick={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
            disabled={deleteMutation.isLoading}
            className="px-4 py-2 bg-red-600 text-white rounded disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default MachineHistory;
