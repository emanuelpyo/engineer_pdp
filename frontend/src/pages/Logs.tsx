import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';

type LogStatus = 'Closed' | 'Monitoring' | 'In Progress';
type Log = {
  id: string;
  machine: { code: string; name: string };
  date: string;
  category: string;
  issue: string;
  action: string;
  downtime: number;
  technician: string;
  status: LogStatus;
};
type LogsResponse = { data: Log[]; meta: any };
type MachineOption = { id: number; code: string; name: string };

const emptyForm: { id: string; machine_id: number; date: string; category: string; issue: string; action: string; downtime: number; technician: string; status: LogStatus } = {
  id: '',
  machine_id: 0,
  date: '',
  category: '',
  issue: '',
  action: '',
  downtime: 0,
  technician: '',
  status: 'Closed',
};

const Logs: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState<Record<string, string>>({ status: '', search: '' });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Log | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Log | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const canEdit = user?.roles.includes('Admin') || user?.roles.includes('Editor');

  const { data, isLoading } = useQuery<LogsResponse>(
    ['logs', filters, page],
    () => api.get('/logs', { params: { ...filters, page } }).then((r) => r.data),
    { keepPreviousData: true }
  );

  const { data: machinesData } = useQuery<{ data: MachineOption[] }>(
    ['machines-options'],
    () => api.get('/machines', { params: { per_page: 1000 } }).then((r) => r.data),
    { staleTime: Infinity }
  );

  const machines: MachineOption[] = machinesData?.data || [];

  const createMutation = useMutation({
    mutationFn: (payload: typeof emptyForm) => api.post('/logs', payload),
    onSuccess: () => {
      queryClient.invalidateQueries(['logs']);
      setModalOpen(false);
      setForm(emptyForm);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<typeof emptyForm> }) =>
      api.put(`/logs/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries(['logs']);
      setModalOpen(false);
      setEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/logs/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['logs']);
      setDeleteTarget(null);
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: (ids: string[]) => api.delete('/logs', { data: { ids } }),
    onSuccess: () => {
      queryClient.invalidateQueries(['logs']);
      setSelected([]);
      setBulkDeleteOpen(false);
    },
  });

  const openCreate = (machineId?: number) => {
    setEditing(null);
    setForm({ ...emptyForm, machine_id: machineId || 0, id: 'BD-2026-' + String((Date.now() % 100000)).padStart(5, '0') });
    setModalOpen(true);
  };

  const openEdit = (log: Log) => {
    setEditing(log);
    setForm({
      id: log.id,
      machine_id: log.machine ? machines.find((m) => m.code === log.machine.code)?.id || 0 : 0,
      date: log.date,
      category: log.category,
      issue: log.issue,
      action: log.action,
      downtime: log.downtime,
      technician: log.technician,
      status: log.status,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) updateMutation.mutate({ id: editing.id, payload: form });
    else createMutation.mutate(form);
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) setSelected(data?.data.map((l) => l.id) || []);
    else setSelected([]);
  };

  const isLoadingForm = createMutation.isLoading || updateMutation.isLoading || deleteMutation.isLoading || bulkDeleteMutation.isLoading;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Breakdown Logs</h1>
        {canEdit && (
          <button onClick={() => openCreate()} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            + Add Log
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <select
          value={filters.status || ''}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="border rounded p-2"
        >
          <option value="">All Status</option>
          <option value="Closed">Closed</option>
          <option value="Monitoring">Monitoring</option>
          <option value="In Progress">In Progress</option>
        </select>
        <select
          value={filters.period || ''}
          onChange={(e) => setFilters({ ...filters, period: e.target.value })}
          className="border rounded p-2"
        >
          <option value="">All Periods</option>
          <option value="Q1">Q1</option>
          <option value="Q2">Q2</option>
          <option value="Q3">Q3</option>
          <option value="Q4">Q4</option>
        </select>
        <select
          value={filters.machine_code || ''}
          onChange={(e) => setFilters({ ...filters, machine_code: e.target.value })}
          className="border rounded p-2"
        >
          <option value="">All Machines</option>
          {machines.map((m) => (
            <option key={m.id} value={m.code}>
              {m.code} – {m.name}
            </option>
          ))}
        </select>
        <input
          type="text"
          placeholder="Search…"
          value={filters.search || ''}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          className="border rounded p-2"
        />
      </div>

      {canEdit && selected.length > 0 && (
        <div className="flex items-center gap-3 bg-rose-50 border border-rose-200 p-3 rounded">
          <span>{selected.length} selected</span>
          <button onClick={() => setBulkDeleteOpen(true)} className="px-3 py-1 bg-rose-600 text-white rounded hover:bg-rose-700">
            Delete Selected
          </button>
          <button onClick={() => setSelected([])} className="px-3 py-1 border rounded">
            Clear
          </button>
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              {canEdit && (
                <th className="p-3 w-10 text-center">
                  <input
                    type="checkbox"
                    onChange={toggleSelectAll}
                    checked={selected.length === data?.data.length && data?.data.length > 0}
                    className="rounded"
                  />
                </th>
              )}
              <th className="p-3 text-left">ID</th>
              <th className="p-3 text-left">Date</th>
              <th className="p-3 text-left">Machine</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-left">Issue / Action</th>
              <th className="p-3 text-right">Downtime</th>
              <th className="p-3 text-left">Technician</th>
              <th className="p-3 text-left">Status</th>
              {canEdit && <th className="p-3 text-right">Actions</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading && <tr><td colSpan={10} className="p-4 text-center">Loading…</td></tr>}
            {!isLoading && data?.data.length === 0 && (
              <tr><td colSpan={10} className="p-4 text-center text-gray-500">No logs found.</td></tr>
            )}
            {data?.data.map((log) => (
              <tr key={log.id} className="hover:bg-gray-50">
                {canEdit && (
                  <td className="p-3 text-center">
                    <input
                      type="checkbox"
                      checked={selected.includes(log.id)}
                      onChange={() => toggleSelect(log.id)}
                      className="rounded"
                    />
                  </td>
                )}
                <td className="p-3 font-mono">{log.id}</td>
                <td className="p-3">{log.date}</td>
                <td className="p-3">
                  <button onClick={() => navigate(`/machines/${log.machine.code}/history`)} className="text-blue-600 hover:underline">
                    {log.machine.code}
                  </button>
                  <div className="text-xs text-gray-500">{log.machine.name}</div>
                </td>
                <td className="p-3">{log.category}</td>
                <td className="p-3 max-w-xs">
                  <p className="truncate">{log.issue}</p>
                  <p className="text-xs text-gray-500 truncate">Action: {log.action}</p>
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
                  <td className="p-3 text-right space-x-2">
                    <button onClick={() => openEdit(log)} className="text-amber-600 hover:underline">
                      Edit
                    </button>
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

      {/* Create/Edit Modal */}
      <Modal open={modalOpen} title={editing ? 'Edit Log' : 'Add Log'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">ID</label>
            <input
              type="text"
              required
              value={form.id}
              onChange={(e) => setForm({ ...form, id: e.target.value })}
              disabled={!!editing}
              className="w-full border rounded p-2 disabled:bg-gray-100"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Machine</label>
            <select
              required
              value={form.machine_id}
              onChange={(e) => setForm({ ...form, machine_id: parseInt(e.target.value) })}
              className="w-full border rounded p-2"
            >
              <option value={0}>Select machine…</option>
              {machines.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.code} – {m.name}
                </option>
              ))}
            </select>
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
            <button type="submit" disabled={isLoadingForm} className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50">
              {editing ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete single */}
      <Modal open={!!deleteTarget} title="Delete Log" onClose={() => setDeleteTarget(null)}>
        <p>Are you sure you want to delete log {deleteTarget?.id}? This cannot be undone.</p>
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

      {/* Bulk delete */}
      <Modal open={bulkDeleteOpen} title="Bulk Delete" onClose={() => setBulkDeleteOpen(false)}>
        <p>Delete {selected.length} selected logs? This cannot be undone.</p>
        <div className="flex justify-end space-x-2 mt-4">
          <button onClick={() => setBulkDeleteOpen(false)} className="px-4 py-2 border rounded">
            Cancel
          </button>
          <button
            onClick={() => bulkDeleteMutation.mutate(selected)}
            disabled={bulkDeleteMutation.isLoading}
            className="px-4 py-2 bg-red-600 text-white rounded disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </Modal>
    </div>
  );
};

export default Logs;
