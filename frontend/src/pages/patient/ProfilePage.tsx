import React, { useState } from 'react';
import {
  User as UserIcon,
  Phone,
  Mail,
  Bell,
  CheckCircle2,
  Calendar,
  Building2,
  Save,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { api } from '../../services/api.js';
import { SINGLE_HOSPITAL } from '../../constants/mockHospitalData.js';

export const ProfilePage: React.FC = () => {
  const { user, updateCurrentUser } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Full name is required.');
      return;
    }
    if (phone.trim() && phone.trim().length !== 10) {
      setError('Phone number must be 10 digits.');
      return;
    }

    setSaving(true);
    setError('');
    setSaved(false);

    try {
      await api
        .post('/auth/sync-profile', {
          name: name.trim(),
          phone: phone.trim(),
          role: 'PATIENT',
        })
        .catch(() => null);

      if (user) {
        updateCurrentUser({
          ...user,
          name: name.trim(),
          phone: phone.trim(),
        });
      }
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err?.message || 'Failed to update profile.');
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
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Patient Registration &amp; Profile</h1>
        <p className="text-xs sm:text-sm text-slate-500">
          View your patient registration details and manage contact information
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-cyan-600 text-white flex items-center justify-center font-bold text-2xl shadow-md flex-shrink-0">
              {(name || user?.name || 'P').charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{name || user?.name}</h2>
              <p className="text-xs text-brand-600 font-semibold uppercase tracking-wider">
                Registered Patient • {SINGLE_HOSPITAL.name}
              </p>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">ID: {user?.id || '—'}</p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-bold self-start">
            <ShieldCheck className="w-4 h-4" /> Verified Account
          </span>
        </div>

        {/* Read-only registration metadata */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
          <div className="p-4 bg-slate-50 rounded-2xl space-y-1 border border-slate-100">
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-slate-500" /> Registered Email
            </span>
            <p className="font-semibold text-slate-800 break-all">{user?.email || '—'}</p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl space-y-1 border border-slate-100">
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-500" /> Registration Date
            </span>
            <p className="font-semibold text-slate-800">
              {user?.created_at ? new Date(user.created_at).toLocaleDateString() : '—'}
            </p>
          </div>

          <div className="p-4 bg-slate-50 rounded-2xl space-y-1 border border-slate-100">
            <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-slate-500" /> Registered Facility
            </span>
            <p className="font-semibold text-slate-800">{SINGLE_HOSPITAL.name}</p>
          </div>
        </div>

        {/* Editable Registration Fields */}
        <form onSubmit={handleSave} className="space-y-4 pt-2 border-t border-slate-100">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Update Contact &amp; Identity Details
          </h3>

          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Phone Number (SMS / WhatsApp)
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

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {saved ? (
              <span className="text-xs text-emerald-600 font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Registration details updated!
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md text-xs flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        {/* Notifications Preference */}
        <div className="p-5 bg-cyan-50/60 border border-cyan-100 rounded-2xl space-y-3">
          <h4 className="font-bold text-xs uppercase tracking-wider text-cyan-900 flex items-center gap-2">
            <Bell className="w-4 h-4 text-cyan-600" />
            Notification Channels
          </h4>
          <p className="text-xs text-slate-600">
            Real-time notifications are enabled for live queue position alerts and appointment confirmations.
          </p>
          <div className="flex flex-wrap items-center gap-4 text-xs font-semibold text-slate-700 pt-1">
            <span className="flex items-center gap-1 text-emerald-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> In-App Web Alerts
            </span>
            <span className="flex items-center gap-1 text-emerald-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" /> Real-Time Sound &amp; Toasts
            </span>
            <span className="flex items-center gap-1 text-cyan-700">
              <CheckCircle2 className="w-4 h-4 text-cyan-500" /> SMS / WhatsApp Ready
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
