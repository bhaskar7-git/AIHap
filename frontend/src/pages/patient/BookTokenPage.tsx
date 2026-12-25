import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Stethoscope, Search, Clock, Bot,
  Users, ChevronRight, Zap, MapPin,
  Ticket, Building2, Award, CalendarClock
} from 'lucide-react';
import { doctorApi, departmentApi } from '../../services/api.js';
import { Doctor, Department } from '../../types/index.js';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.js';
import { DoctorBookingModal } from '../../components/patient/DoctorBookingModal.js';
import {
  MOCK_DEPARTMENTS,
  MOCK_DOCTORS,
  SINGLE_HOSPITAL,
  mergeDepartmentsWithMock,
  mergeDoctorsWithMock,
} from '../../constants/mockHospitalData.js';

export const BookTokenPage: React.FC = () => {
  const navigate = useNavigate();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState(true);

  // Selected doctor for Info + Available Time + Booking modal
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);

  useEffect(() => {
    Promise.all([
      doctorApi.getAll().catch(() => null),
      departmentApi.getAll().catch(() => null),
    ])
      .then(([docRes, deptRes]) => {
        const apiDocs = docRes?.data?.success ? docRes.data.data : [];
        const apiDepts = deptRes?.data?.success ? deptRes.data.data : [];
        setDoctors(mergeDoctorsWithMock(apiDocs));
        setDepartments(mergeDepartmentsWithMock(apiDepts));
      })
      .catch(() => {
        setDoctors(MOCK_DOCTORS);
        setDepartments(MOCK_DEPARTMENTS);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = doctors.filter((doc) => {
    const matchesDept =
      selectedDept === 'ALL' ||
      doc.department_id === selectedDept ||
      doc.department_name?.toLowerCase() ===
        departments.find((d) => d.id === selectedDept)?.name?.toLowerCase();
    const q = search.toLowerCase().trim();
    const qNoDr = q.replace(/^dr\.?\s*/, '');
    return (
      matchesDept &&
      (!q ||
        doc.user_name?.toLowerCase().includes(q) ||
        (qNoDr && doc.user_name?.toLowerCase().includes(qNoDr)) ||
        doc.specialization?.toLowerCase().includes(q) ||
        doc.department_name?.toLowerCase().includes(q) ||
        doc.qualification?.toLowerCase().includes(q))
    );
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <LoadingSpinner message="Loading hospital specialists..." size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">

      {/* ─── Hero Banner ─────────────────────────────────────────────── */}
      <div className="relative bg-gradient-to-r from-brand-700 via-brand-600 to-cyan-600 rounded-3xl p-6 sm:p-8 overflow-hidden shadow-xl">
        <div
          className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 80% 50%, white 0%, transparent 60%)' }}
        />
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white text-[11px] font-bold tracking-wide">
              <Building2 className="w-3.5 h-3.5" />
              {SINGLE_HOSPITAL.name} • {SINGLE_HOSPITAL.city} OPD
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white flex items-center gap-2">
              <Ticket className="w-7 h-7" /> Book Your Token
            </h1>
            <p className="text-white/85 text-sm max-w-lg">
              Click any doctor&apos;s name to view their clinical profile, available time slots, and book your OPD appointment at <strong>{SINGLE_HOSPITAL.name}</strong>.
            </p>
          </div>
          <button
            onClick={() => navigate('/patient/book-appointment')}
            className="group flex items-center gap-3 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/30 rounded-2xl px-5 py-4 transition-all shadow-lg flex-shrink-0"
          >
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <p className="text-white font-bold text-sm">Not sure which doctor?</p>
              <p className="text-white/75 text-xs">Chat with Aria — AI assistant</p>
            </div>
            <ChevronRight className="w-4 h-4 text-white/60 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </div>

      {/* ─── Search + Count ──────────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 flex flex-col sm:flex-row gap-3 items-center">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search doctor name, specialization, or department..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
        <div className="flex items-center gap-1.5 text-xs text-slate-500 flex-shrink-0">
          <Users className="w-4 h-4 text-brand-500" />
          <span><strong className="text-slate-800">{filtered.length}</strong> doctors available</span>
        </div>
      </div>

      {/* ─── Department Pills ────────────────────────────────────────── */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          onClick={() => setSelectedDept('ALL')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            selectedDept === 'ALL'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          All ({doctors.length})
        </button>
        {departments.map((d) => (
          <button
            key={d.id}
            onClick={() => setSelectedDept(d.id)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              selectedDept === d.id
                ? 'bg-brand-600 text-white shadow-sm'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {d.name}
          </button>
        ))}
      </div>

      {/* ─── Doctor Cards Grid ───────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.length === 0 ? (
          <div className="col-span-full bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-4">
            <Stethoscope className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="font-bold text-slate-700">No doctors matched your search.</p>
            <button
              onClick={() => navigate('/patient/book-appointment')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 text-white rounded-xl text-sm font-bold hover:bg-brand-700 transition-colors"
            >
              <Bot className="w-4 h-4" /> Let Aria help you
            </button>
          </div>
        ) : (
          filtered.map((doc) => {
            const previewSlots = doc.available_slots?.slice(0, 3) || [];
            const extraSlotsCount = Math.max(0, (doc.available_slots?.length || 0) - 3);

            return (
              <div
                key={doc.id}
                className="group bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-xl hover:border-brand-200 transition-all duration-300 flex flex-col overflow-hidden"
              >
                {/* Card Header — Clicking Doctor Name opens Info & Available Times Modal */}
                <div className="p-5 flex items-start gap-4 border-b border-slate-100">
                  <button
                    type="button"
                    onClick={() => setSelectedDoctor(doc)}
                    className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-50 to-cyan-50 text-brand-700 flex items-center justify-center font-black text-lg border border-brand-100 flex-shrink-0 group-hover:scale-105 transition-transform cursor-pointer"
                    aria-label={`View ${doc.user_name} profile`}
                  >
                    DR
                  </button>
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => setSelectedDoctor(doc)}
                      className="text-left w-full group/name"
                      title="Click to view doctor info, available times & book appointment"
                    >
                      <h3 className="font-extrabold text-slate-900 group-hover/name:text-brand-600 group-hover/name:underline truncate text-sm sm:text-base transition-colors">
                        {doc.user_name}
                      </h3>
                    </button>
                    <p className="text-xs font-semibold text-brand-600 truncate">{doc.specialization}</p>
                    <p className="text-[11px] text-slate-400 truncate">{doc.qualification}</p>
                  </div>
                  {doc.available ? (
                    <span className="flex-shrink-0 px-2 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-bold rounded-full border border-emerald-200 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Available
                    </span>
                  ) : (
                    <span className="flex-shrink-0 px-2 py-1 bg-amber-50 text-amber-700 text-[10px] font-bold rounded-full border border-amber-200">
                      Limited
                    </span>
                  )}
                </div>

                {/* Clinical Info & Available Slots Preview */}
                <div className="px-5 py-3.5 space-y-2.5 text-xs flex-1">
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-amber-400" /> Department</span>
                    <strong className="text-slate-800">{doc.department_name}</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-cyan-500" /> OPD Room</span>
                    <strong className="text-slate-800">{doc.room_number || 'Room 204'}</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center gap-1.5"><Award className="w-3.5 h-3.5 text-brand-500" /> Experience / Fee</span>
                    <strong className="text-slate-800">{doc.experience_years ?? 10}+ yrs • ₹{doc.consultation_fee ?? 600}</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-slate-400" /> Avg Consult</span>
                    <strong className="text-brand-700">~{doc.average_consultation_time} min</strong>
                  </div>

                  {previewSlots.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                        <CalendarClock className="w-3 h-3 text-emerald-500" /> Today&apos;s Available Slots
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {previewSlots.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedDoctor(doc)}
                            className="px-2 py-0.5 bg-emerald-50 hover:bg-brand-50 text-emerald-700 hover:text-brand-700 border border-emerald-200 hover:border-brand-300 rounded-lg text-[11px] font-bold transition-colors"
                          >
                            {slot}
                          </button>
                        ))}
                        {extraSlotsCount > 0 && (
                          <button
                            type="button"
                            onClick={() => setSelectedDoctor(doc)}
                            className="px-2 py-0.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-[11px] font-bold transition-colors"
                          >
                            +{extraSlotsCount} more
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="p-4 pt-0 flex items-center gap-2">
                  <Link
                    to={`/patient/queue?doctor=${doc.id}`}
                    className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1 transition-colors"
                  >
                    <Users className="w-3.5 h-3.5" /> Live Queue
                  </Link>
                  <button
                    type="button"
                    onClick={() => setSelectedDoctor(doc)}
                    className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow-sm hover:shadow transition-all"
                  >
                    <Ticket className="w-3.5 h-3.5" /> Book Token
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ─── Bottom AI Banner ────────────────────────────────────────── */}
      <div
        onClick={() => navigate('/patient/book-appointment')}
        className="cursor-pointer bg-gradient-to-r from-slate-900 to-brand-900 rounded-2xl p-5 flex items-center gap-4 hover:from-brand-900 hover:to-slate-900 transition-all shadow-lg group"
      >
        <div className="w-12 h-12 rounded-2xl bg-brand-500/20 border border-brand-400/30 flex items-center justify-center flex-shrink-0">
          <Bot className="w-6 h-6 text-brand-300" />
        </div>
        <div className="flex-1">
          <p className="text-white font-bold text-sm">Not sure which specialist to choose?</p>
          <p className="text-slate-400 text-xs">Aria will chat with you and recommend the perfect specialist at {SINGLE_HOSPITAL.name} based on your symptoms.</p>
        </div>
        <ChevronRight className="w-5 h-5 text-brand-400 group-hover:translate-x-1 transition-transform flex-shrink-0" />
      </div>

      {/* ─── Doctor Information & Appointment Booking Modal ─────────── */}
      <DoctorBookingModal
        doctor={selectedDoctor}
        redirectPath="/patient/book-token"
        onClose={() => setSelectedDoctor(null)}
      />
    </div>
  );
};
