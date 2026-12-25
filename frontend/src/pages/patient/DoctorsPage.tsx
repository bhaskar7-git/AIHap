import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Stethoscope, Search, Building2, Sparkles, Clock, MapPin } from 'lucide-react';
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

export const DoctorsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialSearch = searchParams.get('search') || '';

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDept, setSelectedDept] = useState<string>('ALL');
  const [search, setSearch] = useState<string>(initialSearch);
  const [loading, setLoading] = useState(true);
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
    const matchesSearch =
      !q ||
      doc.user_name?.toLowerCase().includes(q) ||
      (qNoDr && doc.user_name?.toLowerCase().includes(qNoDr)) ||
      doc.specialization?.toLowerCase().includes(q) ||
      doc.department_name?.toLowerCase().includes(q) ||
      doc.qualification?.toLowerCase().includes(q);

    return matchesDept && matchesSearch;
  });

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <LoadingSpinner message="Searching specialists & doctors..." size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-[11px] font-bold mb-1.5">
            <Building2 className="w-3 h-3" /> {SINGLE_HOSPITAL.name}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Find Specialists & Doctors</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Click any doctor&apos;s name to view their profile, available time slots, and book an appointment
          </p>
        </div>

        {/* Global Search Bar */}
        <div className="relative max-w-sm w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search Cardiology, Dr. Ravi, Medicine..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 shadow-sm"
          />
        </div>
      </div>

      {/* Department Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedDept('ALL')}
          className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
            selectedDept === 'ALL'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          All Specializations ({doctors.length})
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

      {/* Doctor Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.length === 0 ? (
          <div className="col-span-full bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
            <Stethoscope className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="font-bold text-slate-700">No doctors matched your search criteria.</p>
            <p className="text-xs text-slate-400">Try searching for &quot;Cardiology&quot;, &quot;Medicine&quot;, or &quot;General&quot;.</p>
          </div>
        ) : (
          filtered.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <button
                    type="button"
                    onClick={() => setSelectedDoctor(doc)}
                    className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center font-black text-lg border border-brand-100 flex-shrink-0 hover:scale-105 transition-transform"
                  >
                    DR
                  </button>
                  <div className="flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => setSelectedDoctor(doc)}
                      className="text-left w-full group/name"
                      title="Click to view info & available times"
                    >
                      <h3 className="font-bold text-base text-slate-900 group-hover/name:text-brand-600 group-hover/name:underline truncate transition-colors">
                        {doc.user_name}
                      </h3>
                    </button>
                    <p className="text-xs font-semibold text-brand-600 truncate">{doc.specialization}</p>
                    <p className="text-[11px] text-slate-400 truncate">{doc.qualification}</p>
                  </div>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Department:</span>
                    <strong className="text-slate-800">{doc.department_name}</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center gap-1"><MapPin className="w-3 h-3 text-slate-400" /> OPD Room:</span>
                    <strong className="text-slate-800">{doc.room_number || 'Room 204'}</strong>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3 text-slate-400" /> Avg Consult:</span>
                    <strong className="text-brand-700">~{doc.average_consultation_time} min</strong>
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <Link
                  to={`/patient/queue?doctor=${doc.id}`}
                  className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs flex items-center justify-center transition-colors"
                >
                  Live Queue
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedDoctor(doc)}
                  className="flex-1 py-2.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1 shadow-sm hover:shadow transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5" /> View & Book
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <DoctorBookingModal
        doctor={selectedDoctor}
        redirectPath="/patient/doctors"
        onClose={() => setSelectedDoctor(null)}
      />
    </div>
  );
};
