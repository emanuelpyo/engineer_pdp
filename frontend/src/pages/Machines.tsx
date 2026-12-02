import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';
import Modal from '../components/Modal';
import { useAuth } from '../context/AuthContext';

type Machine = { id: number; code: string; name: string; category: string; user_area: string; units: number };
type MachinesResponse = { data: Machine[]; meta: any };

const emptyForm: Omit<Machine, 'id'> = { code: '', name: '', category: '', user_area: '', units: 1 };

const Machines: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ search: '' });
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Machine | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [deleteTarget, setDeleteTarget] = useState<Machine | null>(null);

  const canEdit = user?.roles.includes('Admin') || user?.roles.includes('Editor');

  const { data, isLoading } = useQuery<MachinesResponse>(
    ['machines', filters, page],
    () => api.get('/machines', { params: { ...filters, page } }).then((r) => r.data),
    { keepPreviousData: true }
  );

  const createMutation = useMutation({
    mutationFn: (payload: Omit<Machine, 'id'>) => api.post('/machines', payload),
    onSuccess: () => {
      queryClient.invalidateQueries(['machines']);
      setModalOpen(false);
      setForm(emptyForm);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }: { id: number; payload: Partial<Machine> }) => api.put(`/machines/${id}`, payload),
    onSuccess: () => {
      queryClient.invalidateQueries(['machines']);
      setModalOpen(false);
      setEditing(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/machines/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries(['machines']);
      setDeleteTarget(null);
    },
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (m: Machine) => {
    setEditing(m);
    setForm({ code: m.code, name: m.name, category: m.category, user_area: m.user_area, units: m.units });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) updateMutation.mutate({ id: editing.id, payload: form });
    else createMutation.mutate(form);
  };

  const isLoadingForm = createMutation.isLoading || updateMutation.isLoading || deleteMutation.isLoading;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Machines</h1>
        {canEdit && (
          <button onClick={openCreate} className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            + Add Machine
          </button>
        )}
      </div>

      <input
        type="text"
        placeholder="Search…"
        value={filters.search}
        onChange={(e) => {
          setFilters({ ...filters, search: e.target.value });
          setPage(1);
        }}
        className="w-full md:w-1/3 border rounded p-2"
      />

      <div className="overflow-x-auto bg-white rounded shadow">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              <th className="p-3 text-left">Code</th>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Category</th>
              <th className="p-3 text-left">Area</th>
              <th className="p-3 text-center">Units</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {isLoading && <tr><td colSpan={6} className="p-4 text-center">Loading…</td></tr>}
            {!isLoading && data?.data.length === 0 && (
              <tr><td colSpan={6} className="p-4 text-center text-gray-500">No machines found.</td></tr>
            )}
            {data?.data.map((m) => (
              <tr key={m.id} className="hover:bg-gray-50">
                <td className="p-3 font-mono">{m.code}</td>
                <td className="p-3">{m.name}</td>
                <td className="p-3">{m.category}</td>
                <td className="p-3">{m.user_area}</td>
                <td className="p-3 text-center">{m.units}</td>
                <td className="p-3 text-right space-x-2">
                  <button onClick={() => navigate(`/machines/${m.code}/history`)} className="text-blue-600 hover:underline">
                    History
                  </button>
                  {canEdit && (
                    <>
                      <button onClick={() => openEdit(m)} className="text-amber-600 hover:underline">
                        Edit
                      </button>
                      <button onClick={() => setDeleteTarget(m)} className="text-red-600 hover:underline">
                        Delete
                      </button>
                    </>
                  )}
                </td>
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
      <Modal open={modalOpen} title={editing ? 'Edit Machine' : 'Add Machine'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="machine-code">Code</label>
            <input
              id="machine-code"
              type="text"
              name="code"
              required
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
              className="w-full border rounded p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Name</label>
            <input
              type="text"
              name="name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full border rounded p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <input
              type="text"
              name="category"
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full border rounded p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Area</label>
            <input
              type="text"
              name="user_area"
              required
              value={form.user_area}
              onChange={(e) => setForm({ ...form, user_area: e.target.value })}
              className="w-full border rounded p-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Units</label>
            <input
              type="number"
              min={1}
              required
              value={form.units}
              onChange={(e) => {
                const units = Number.parseInt(e.target.value, 10);
                setForm({ ...form, units: Number.isNaN(units) ? 1 : units });
              }}
              className="w-full border rounded p-2"
            />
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

      {/* Delete Confirmation */}
      <Modal open={!!deleteTarget} title="Delete Machine" onClose={() => setDeleteTarget(null)}>
        <p>Are you sure you want to delete machine {deleteTarget?.code}? This cannot be undone.</p>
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

export default Machines;
