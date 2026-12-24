import React, { useEffect, useState } from 'react';
import {
  Stethoscope,
  Save,
  CheckCircle2,
  User as UserIcon,
  Phone,
  Mail,
  Award,
  Building2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { doctorApi } from '../../services/api.js';
import { MOCK_DEPARTMENTS, SINGLE_HOSPITAL } from '../../constants/mockHospitalData.js';

export const DoctorProfilePage: React.FC = () => {
  const { user, refreshUser, updateCurrentUser } = useAuth();
  const doctorId = user?.doctor?.id || user?.id || 'doc-01';

  const [name, setName] = useState<string>(user?.name || '');
  const [phone, setPhone] = useState<string>(user?.phone || '');
  const [specialization, setSpecialization] = useState<string>(
    user?.doctor?.specialization || 'General Physician'
  );
  const [qualification, setQualification] = useState<string>(
    user?.doctor?.qualification || 'MBBS'
  );
  const [departmentName, setDepartmentName] = useState<string>(
    user?.doctor?.department_name || 'General Medicine'
  );
  const [avgTime, setAvgTime] = useState<number>(
    user?.doctor?.average_consultation_time || 10
  );
  const [available, setAvailable] = useState<boolean>(
    user?.doctor?.available !== undefined ? user.doctor.available : true
  );

  const [saving, setSaving] = useState<boolean>(false);
  const [savedSuccess, setSavedSuccess] = useState<boolean>(false);
  const [error, setError] = useState<string>('');

  // Load latest doctor profile from backend on mount
  useEffect(() => {
    let active = true;
    doctorApi
      .getById(doctorId)
      .then((res) => {
        if (!active || !res.data?.success || !res.data.data) return;
        const d = res.data.data;
        if (d.user_name) setName(d.user_name);
        if (d.user_phone !== undefined) setPhone(d.user_phone);
        if (d.specialization) setSpecialization(d.specialization);
        if (d.qualification) setQualification(d.qualification);
        if (d.department_name) setDepartmentName(d.department_name);
        if (d.average_consultation_time) setAvgTime(d.average_consultation_time);
        if (typeof d.available === 'boolean') setAvailable(d.available);
      })
      .catch(() => {
        // Use current AuthContext values seamlessly
      });
    return () => {
      active = false;
    };
  }, [doctorId]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Full name is required.');
      return;
    }

    setSaving(true);
    setError('');
    setSavedSuccess(false);

    const payload = {
      name: name.trim(),
      phone: phone.trim(),
      specialization: specialization.trim() || 'General Physician',
      qualification: qualification.trim() || 'MBBS',
      department_name: departmentName,
      average_consultation_time: avgTime,
      available,
    };

    try {
      const res = await doctorApi.update(doctorId, payload);
      if (user) {
        updateCurrentUser({
          ...user,
          name: payload.name,
          phone: payload.phone,
          doctor: {
            ...(user.doctor || {
              id: doctorId,
              user_id: user.id,
              hospital_id: SINGLE_HOSPITAL.id,
              department_id: 'dept-01',
              created_at: new Date().toISOString(),
            }),
            ...(res.data?.data || {}),
            specialization: payload.specialization,
            qualification: payload.qualification,
            department_name: payload.department_name,
            average_consultation_time: payload.average_consultation_time,
            available: payload.available,
            user_name: payload.name,
            user_phone: payload.phone,
            hospital_name: SINGLE_HOSPITAL.name,
          },
        });
      }
      await refreshUser();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3500);
    } catch (err: any) {
      // If backend is temporarily unreachable or local-only session, still save locally in AuthContext
      const status = err?.response?.status;
      if (!status || status === 404 || status >= 500) {
        if (user) {
          updateCurrentUser({
            ...user,
            name: payload.name,
            phone: payload.phone,
            doctor: {
              ...(user.doctor || {
                id: doctorId,
                user_id: user.id,
                hospital_id: SINGLE_HOSPITAL.id,
                department_id: 'dept-01',
                created_at: new Date().toISOString(),
              }),
              specialization: payload.specialization,
              qualification: payload.qualification,
              department_name: payload.department_name,
              average_consultation_time: payload.average_consultation_time,
              available: payload.available,
              user_name: payload.name,
              user_phone: payload.phone,
              hospital_name: SINGLE_HOSPITAL.name,
            },
          });
        }
        setSavedSuccess(true);
        setTimeout(() => setSavedSuccess(false), 3500);
      } else {
        setError(err?.response?.data?.message || err?.message || 'Failed to update profile.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8">
      <div className="space-y-1">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-[11px] font-bold mb-1">
          <Building2 className="w-3.5 h-3.5" /> {SINGLE_HOSPITAL.name}
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          Doctor Profile &amp; Queue Configuration
        </h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Edit your clinical profile, contact details, availability, and consultation duration
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <form onSubmit={handleSave} className="space-y-6">
          {/* Header summary */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-cyan-600 text-white flex items-center justify-center font-bold text-2xl shadow-md flex-shrink-0">
                {(name || user?.name || 'D').charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">{name || user?.name}</h2>
                <p className="text-xs text-brand-600 font-semibold">{specialization}</p>
                <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                  <Mail className="w-3.5 h-3.5" /> {user?.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setAvailable((v) => !v)}
              className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all self-start sm:self-center ${
                available
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
              }`}
            >
              {available ? '● Available for OPD' : '○ Currently Offline'}
            </button>
          </div>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Editable Personal & Contact Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Dr. Full Name"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                  placeholder="10-digit mobile number"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                />
              </div>
            </div>
          </div>

          {/* Editable Clinical Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Specialization
              </label>
              <div className="relative">
                <Stethoscope className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="e.g. Cardiologist, General Physician"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Qualification
              </label>
              <div className="relative">
                <Award className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={qualification}
                  onChange={(e) => setQualification(e.target.value)}
                  placeholder="e.g. MBBS, MD"
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Department
              </label>
              <select
                value={departmentName}
                onChange={(e) => setDepartmentName(e.target.value)}
                className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
              >
                {MOCK_DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.name}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Average Consultation Duration (Minutes)
              </label>
              <div className="relative">
                <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="number"
                  min="2"
                  max="60"
                  value={avgTime}
                  onChange={(e) => setAvgTime(parseInt(e.target.value, 10) || 5)}
                  className="w-full pl-10 pr-20 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-bold text-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                />
                <span className="absolute right-3.5 top-3 text-xs text-slate-400 font-semibold">minutes</span>
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Used in smart formula: <code className="font-mono text-brand-600">Wait = PatientsAhead × {avgTime} min + Delay</code>
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-slate-100">
            {savedSuccess ? (
              <span className="text-xs text-emerald-600 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Profile updated and saved successfully!
              </span>
            ) : (
              <span className="text-xs text-slate-400">
                Changes reflect across your dashboard and queue estimates.
              </span>
            )}
            <button
              type="submit"
              disabled={saving}
              className="sm:ml-auto px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md text-xs flex items-center justify-center gap-1.5 disabled:opacity-50 transition-all"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving Changes...' : 'Save Profile Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
