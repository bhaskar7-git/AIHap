import React, { useState, useEffect } from 'react';
import { Plus, Search, Eye, EyeOff, Pencil, Trash2, CheckCircle2, XCircle } from 'lucide-react';
import { doctorApi, departmentApi, adminApi } from '../../services/api.js';
import { Doctor, Department } from '../../types/index.js';
import { Modal } from '../../components/common/Modal.js';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.js';
import {
  MOCK_DEPARTMENTS,
  SINGLE_HOSPITAL,
  mergeDepartmentsWithMock,
  mergeDoctorsWithMock,
} from '../../constants/mockHospitalData.js';

export const AdminDoctorsPage: React.FC = () => {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>(MOCK_DEPARTMENTS);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [departmentId, setDepartmentId] = useState('dept-01');
  const [specialization, setSpecialization] = useState('');
  const [qualification, setQualification] = useState('');
  const [avgTime, setAvgTime] = useState<number>(10);
  const [available, setAvailable] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [docRes, deptRes, dashRes] = await Promise.all([
        doctorApi.getAll().catch(() => null),
        departmentApi.getAll().catch(() => null),
        adminApi.getDashboard().catch(() => null),
      ]);

      const apiDocs = dashRes?.data?.success
        ? dashRes.data.data.doctors
        : docRes?.data?.success
        ? docRes.data.data
        : [];
      const apiDepts = deptRes?.data?.success ? deptRes.data.data : [];

      setDoctors(mergeDoctorsWithMock(apiDocs));
      const mergedDepts = mergeDepartmentsWithMock(apiDepts);
      setDepartments(mergedDepts);
      if (mergedDepts.length > 0 && !departmentId) {
        setDepartmentId(mergedDepts[0].id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openCreateModal = () => {
    setEditingDoctor(null);
    setName('');
    setEmail('');
    setPhone('');
    setPassword('');
    setSpecialization('');
    setQualification('');
    setAvgTime(10);
    setAvailable(true);
    setError('');
    setIsModalOpen(true);
  };

  const openEditModal = (doc: Doctor) => {
    setEditingDoctor(doc);
    setName(doc.user_name || '');
    setEmail(doc.user_email || '');
    setPhone(doc.user_phone || '');
    setPassword('');
    setDepartmentId(doc.department_id || departments[0]?.id || 'dept-01');
    setSpecialization(doc.specialization || '');
    setQualification(doc.qualification || '');
    setAvgTime(doc.average_consultation_time || 10);
    setAvailable(doc.available);
    setError('');
    setIsModalOpen(true);
  };

  const handleSaveDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      setSubmitting(true);
      if (editingDoctor) {
        await adminApi.updateDoctor(editingDoctor.id, {
          name: name.trim(),
          phone: phone.trim(),
          specialization: specialization.trim(),
          qualification: qualification.trim(),
          average_consultation_time: avgTime,
          available,
        });
      } else {
        if (!name.trim() || !email.trim() || !phone.trim() || !password) {
          setError('Name, email, phone, and password are required.');
          setSubmitting(false);
          return;
        }
        await doctorApi.create({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          hospital_id: SINGLE_HOSPITAL.id,
          department_id: departmentId,
          specialization: specialization.trim() || 'Specialist',
          qualification: qualification.trim() || 'MBBS, MD',
          average_consultation_time: avgTime,
        });
      }
      await fetchData();
      setIsModalOpen(false);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to save doctor.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleAvailability = async (doc: Doctor) => {
    try {
      await adminApi.updateDoctor(doc.id, { available: !doc.available });
      setDoctors((prev) =>
        prev.map((d) => (d.id === doc.id ? { ...d, available: !d.available } : d))
      );
    } catch (err) {
      console.error('Toggle availability error:', err);
    }
  };

  const handleDeleteDoctor = async (doc: Doctor) => {
    if (!window.confirm(`Remove doctor "${doc.user_name}" from ${SINGLE_HOSPITAL.name}?`)) return;
    try {
      await adminApi.deleteDoctor(doc.id);
      setDoctors((prev) => prev.filter((d) => d.id !== doc.id));
    } catch (err) {
      console.error('Failed to delete doctor:', err);
    }
  };

  const q = search.toLowerCase().trim();
  const filtered = doctors.filter(
    (doc) =>
      !q ||
      (doc.user_name || '').toLowerCase().includes(q) ||
      (doc.specialization || '').toLowerCase().includes(q) ||
      (doc.department_name || '').toLowerCase().includes(q)
  );

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <LoadingSpinner message="Loading doctor directory..." size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Medical Doctor Management</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage all doctors at {SINGLE_HOSPITAL.name} ({doctors.length} specialists)
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative max-w-xs w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              placeholder="Search doctor, department..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm"
            />
          </div>
          <button
            onClick={openCreateModal}
            className="px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md text-xs flex items-center justify-center gap-1.5 transition-all"
          >
            <Plus className="w-4 h-4" /> Add Doctor Account
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((doc) => (
          <div key={doc.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center font-bold text-base flex-shrink-0">
                    DR
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-base text-slate-900 truncate">{doc.user_name}</h3>
                    <p className="text-xs font-semibold text-brand-600 truncate">{doc.specialization}</p>
                    <p className="text-[11px] text-slate-400 truncate">{doc.qualification}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleAvailability(doc)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 border flex-shrink-0 ${
                    doc.available
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                  title="Click to toggle availability"
                >
                  {doc.available ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  {doc.available ? 'Active' : 'Offline'}
                </button>
              </div>

              <div className="p-3.5 bg-slate-50 rounded-2xl space-y-1.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Department:</span>
                  <strong className="text-slate-800">{doc.department_name}</strong>
                </div>
                <div className="flex justify-between">
                  <span>OPD Room:</span>
                  <strong className="text-slate-800">{doc.room_number || 'Room 204'}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Avg Consult:</span>
                  <strong className="text-brand-700 font-mono">~{doc.average_consultation_time} min</strong>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => openEditModal(doc)}
                className="flex-1 py-2 bg-slate-100 hover:bg-brand-50 text-slate-700 hover:text-brand-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                type="button"
                onClick={() => handleDeleteDoctor(doc)}
                className="py-2 px-3 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition-colors"
                title="Remove Doctor"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit Doctor Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingDoctor ? 'Edit Doctor Profile' : 'Register Doctor Staff'}
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleSaveDoctor} className="space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Doctor Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. Rajesh Gupta"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white"
              />
            </div>
            {!editingDoctor && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rajesh@hospital.com"
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white"
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Phone</label>
              <input
                type="tel"
                required={!editingDoctor}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                placeholder="9876543210"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white"
              />
            </div>
            {!editingDoctor && (
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Temporary Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full p-3 pr-11 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Department</label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold focus:bg-white"
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Qualification</label>
              <input
                type="text"
                value={qualification}
                onChange={(e) => setQualification(e.target.value)}
                placeholder="MBBS, MD"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-1">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Avg Time (min)</label>
              <input
                type="number"
                min="2"
                max="60"
                value={avgTime}
                onChange={(e) => setAvgTime(parseInt(e.target.value, 10) || 5)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-brand-700 focus:bg-white"
              />
            </div>
            <div className="col-span-2">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">Specialization</label>
              <input
                type="text"
                value={specialization}
                onChange={(e) => setSpecialization(e.target.value)}
                placeholder="Senior Consultant Internist"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t border-slate-100">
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
              className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs shadow-md disabled:opacity-50"
            >
              {submitting ? 'Saving...' : editingDoctor ? 'Update Doctor' : 'Save Doctor'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
