import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Hospital as HospitalIcon, MapPin, Phone, Stethoscope, ShieldCheck, Building2 } from 'lucide-react';
import { hospitalApi } from '../../services/api.js';
import { Hospital } from '../../types/index.js';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.js';
import { SINGLE_HOSPITAL } from '../../constants/mockHospitalData.js';

export const HospitalsPage: React.FC = () => {
  const [hospital, setHospital] = useState<Hospital>(SINGLE_HOSPITAL);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    hospitalApi
      .getAll()
      .then((res) => {
        if (res.data.success && res.data.data.length > 0) {
          const primary =
            res.data.data.find((h) => h.id === SINGLE_HOSPITAL.id) || res.data.data[0];
          setHospital(primary);
        }
      })
      .catch(() => {
        setHospital(SINGLE_HOSPITAL);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <LoadingSpinner message="Loading hospital details..." size="lg" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-xs font-bold mb-2">
          <Building2 className="w-3.5 h-3.5" /> Single-Hospital OPD System
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{hospital.name}</h1>
        <p className="text-xs sm:text-sm text-slate-500">
          Centralized appointment, token generation, and live clinical queue portal
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center font-bold">
              <HospitalIcon className="w-7 h-7" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{hospital.name}</h2>
              <p className="text-xs sm:text-sm text-slate-500 flex items-center gap-1.5 mt-1">
                <MapPin className="w-4 h-4 text-slate-400 flex-shrink-0" />
                {hospital.address}, {hospital.city}
              </p>
            </div>
          </div>

          <span className="text-emerald-600 font-semibold text-xs flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-full self-start">
            <ShieldCheck className="w-4 h-4" /> Verified Active Facility
          </span>
        </div>

        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-sm text-slate-600">
          <span className="flex items-center gap-2">
            <Phone className="w-4 h-4 text-slate-400" />
            Helpdesk: <strong className="text-slate-800">{hospital.phone}</strong>
          </span>
          <span className="text-xs text-slate-500">OPD Hours: Mon – Sat • 09:00 AM – 06:00 PM</span>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <Link
            to="/patient/doctors"
            className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Stethoscope className="w-4 h-4" /> View All Specialists
          </Link>
          <Link
            to="/patient/book-token"
            className="flex-1 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-sm flex items-center justify-center transition-colors shadow-sm"
          >
            Book OPD Token
          </Link>
        </div>
      </div>
    </div>
  );
};
