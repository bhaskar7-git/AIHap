import React, { useState, useEffect } from 'react';
import { Search, Plus, Pencil, Trash2, Users, Eye, Mail, Phone, Calendar, ShieldCheck, Building2 } from 'lucide-react';
import { adminApi } from '../../services/api.js';
import { User } from '../../types/index.js';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.js';
import { Modal } from '../../components/common/Modal.js';
import { getLocallyRegisteredPatients } from '../../context/AuthContext.js';
import { SINGLE_HOSPITAL } from '../../constants/mockHospitalData.js';

export const AdminPatientsPage: React.FC = () => {
  const [patients, setPatients] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  // View Details Modal
  const [viewingPatient, setViewingPatient] = useState<User | null>(null);

  // Add/Edit Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchPatients = async () => {
    const localPatients = getLocallyRegisteredPatients();
    try {
      const res = await adminApi.getDashboard();
      const apiPatients: User[] = res.data?.success ? res.data.data.patients || [] : [];
      const mergedMap = new Map<string, User>();
      for (const p of apiPatients) {
        mergedMap.set((p.email || p.id).toLowerCase(), p);
      }
      for (const lp of localPatients) {
        const key = (lp.email || lp.id).toLowerCase();
        if (!mergedMap.has(key)) {
          mergedMap.set(key, lp);
        }
      }
      setPatients(Array.from(mergedMap.values()));
    } catch (err) {
      console.error('Failed to load patients:', err);
      setPatients(localPatients);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const openAddModal = () => {
    setEditingPatient(null);
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (patient: User) => {
    setEditingPatient(patient);
    setName(patient.name || '');
    setEmail(patient.email || '');
    setPhone(patient.phone || '');
    setPassword('');
    setError('');
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Patient name is required.');
      return;
    }
    try {
      setSubmitting(true);
      setError('');
      if (editingPatient) {
        await adminApi.updatePatient(editingPatient.id, {
          name: name.trim(),
          phone: phone.trim(),
        });
      } else {
        if (!email.trim() || !password) {
          setError('Email and password are required for new patient.');
          setSubmitting(false);
          return;
        }
        await adminApi.createPatient({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
        });
      }
      await fetchPatients();
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save patient.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (patient: User) => {
    if (!window.confirm(`Remove patient account "${patient.name}"?`)) return;
    try {
      await adminApi.deletePatient(patient.id);
      setPatients((prev) => prev.filter((p) => p.id !== patient.id));
    } catch (err) {
      console.error('Failed to delete patient:', err);
    }
  };

  const q = search.toLowerCase().trim();
  const filtered = patients.filter(
    (p) =>
      !q ||
      (p.name || '').toLowerCase().includes(q) ||
      (p.email || '').toLowerCase().includes(q) ||
      (p.phone || '').includes(q) ||
      (p.id || '').toLowerCase().includes(q)
  );

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <LoadingSpinner message="Loading patient registry database..." size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Hospital Patient Directory</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage all registered patients and view full registration details ({patients.length} total)
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search name, email, phone, ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm"
            />
          </div>

          <button
            onClick={openAddModal}
            className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md text-xs flex items-center justify-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Patient
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 sm:p-8 space-y-4">
        {filtered.length === 0 ? (
          <div className="text-center py-12 space-y-2">
            <Users className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="font-bold text-slate-700">No patients found</p>
            <p className="text-xs text-slate-400">
              Registered patients will appear here automatically, or add one manually.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 uppercase text-[11px] tracking-wider font-bold">
                  <th className="py-3.5 px-4">Patient Name</th>
                  <th className="py-3.5 px-4">Contact Phone</th>
                  <th className="py-3.5 px-4">Email Address</th>
                  <th className="py-3.5 px-4">Patient ID</th>
                  <th className="py-3.5 px-4">Registered</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-brand-50 text-brand-700 flex items-center justify-center font-bold text-xs flex-shrink-0">
                        {(p.name || 'P').charAt(0).toUpperCase()}
                      </div>
                      <button
                        type="button"
                        onClick={() => setViewingPatient(p)}
                        className="hover:text-brand-600 hover:underline text-left"
                        title="View full registration details"
                      >
                        {p.name || 'Unnamed Patient'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{p.phone || '—'}</td>
                    <td className="py-3.5 px-4 text-slate-500">{p.email || '—'}</td>
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-400">
                      {p.id ? `${p.id.slice(0, 12)}...` : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400 text-xs">
                      {p.created_at ? new Date(p.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingPatient(p)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-cyan-50 text-slate-600 hover:text-cyan-700 transition-colors"
                          title="View Registration Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(p)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-brand-50 text-slate-600 hover:text-brand-700 transition-colors"
                          title="Edit Patient"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="p-1.5 rounded-lg bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 transition-colors"
                          title="Delete Patient"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Full Registration Details Modal */}
      <Modal
        isOpen={!!viewingPatient}
        onClose={() => setViewingPatient(null)}
        title="Patient Registration Details"
      >
        {viewingPatient && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="w-12 h-12 rounded-2xl bg-brand-100 text-brand-700 flex items-center justify-center font-black text-lg">
                {(viewingPatient.name || 'P').charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className="font-extrabold text-slate-900 text-base">{viewingPatient.name}</h3>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                  <ShieldCheck className="w-3.5 h-3.5" /> Registered {viewingPatient.role}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 text-xs bg-slate-50 rounded-2xl p-4 border border-slate-200">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Email</span>
                <strong className="text-slate-800">{viewingPatient.email || '—'}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" /> Phone</span>
                <strong className="text-slate-800">{viewingPatient.phone || '—'}</strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Registered On</span>
                <strong className="text-slate-800">
                  {viewingPatient.created_at ? new Date(viewingPatient.created_at).toLocaleString() : '—'}
                </strong>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500 flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> Hospital</span>
                <strong className="text-slate-800">{SINGLE_HOSPITAL.name}</strong>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-slate-200">
                <span className="text-slate-500">Patient ID</span>
                <code className="text-[11px] font-mono text-slate-700">{viewingPatient.id}</code>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const p = viewingPatient;
                  setViewingPatient(null);
                  openEditModal(p);
                }}
                className="px-4 py-2 bg-brand-600 text-white font-bold rounded-xl text-xs"
              >
                Edit Details
              </button>
              <button
                type="button"
                onClick={() => setViewingPatient(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingPatient ? 'Edit Patient Record' : 'Register New Patient'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Patient full name"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          {!editingPatient && (
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="patient@example.com"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
              placeholder="10-digit phone number"
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
            />
          </div>

          {!editingPatient && (
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Initial Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm"
              />
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs disabled:opacity-50"
            >
              {submitting ? 'Saving...' : editingPatient ? 'Update Patient' : 'Create Patient'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
