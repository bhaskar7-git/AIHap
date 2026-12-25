import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Layers, RefreshCw, Ticket, Clock, MapPin } from 'lucide-react';
import { doctorApi, queueApi, appointmentApi } from '../../services/api.js';
import { Appointment, Doctor, QueueState } from '../../types/index.js';
import { useSocket } from '../../context/SocketContext.js';
import { useAuth } from '../../context/AuthContext.js';
import { StatusBadge } from '../../components/common/StatusBadge.js';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.js';
import {
  MOCK_DOCTORS,
  buildDoctorQueueState,
  mergeAppointmentsWithLocal,
  mergeDoctorsWithMock,
} from '../../constants/mockHospitalData.js';

export const LiveQueuePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const queryDoctorId = searchParams.get('doctor');

  const { user, isAuthenticated } = useAuth();
  const { subscribeToDoctorQueue, unsubscribeFromDoctorQueue, lastEventTimestamp } = useSocket();

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [myActiveAppointments, setMyActiveAppointments] = useState<Appointment[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string>(queryDoctorId || '');
  const [queueState, setQueueState] = useState<QueueState | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  useEffect(() => {
    const init = async () => {
      try {
        const [docRes, apptRes] = await Promise.all([
          doctorApi.getAll().catch(() => null),
          isAuthenticated ? appointmentApi.getAll().catch(() => null) : Promise.resolve(null),
        ]);

        const list = mergeDoctorsWithMock(docRes?.data?.success ? docRes.data.data : []);
        setDoctors(list);

        const apiAppts = apptRes?.data?.success ? apptRes.data.data : [];
        const allAppts = mergeAppointmentsWithLocal(apiAppts, user?.id);
        const activeAppts = allAppts.filter(
          (a) =>
            a.status === 'WAITING' ||
            a.status === 'BOOKED' ||
            a.status === 'CALLED' ||
            a.status === 'IN_CONSULTATION'
        );
        setMyActiveAppointments(activeAppts);

        if (queryDoctorId) {
          setSelectedDoctorId(queryDoctorId);
        } else if (activeAppts.length > 0 && activeAppts[0].doctor_id) {
          setSelectedDoctorId(activeAppts[0].doctor_id);
        } else if (list.length > 0) {
          setSelectedDoctorId(list[0].id);
        }
      } catch {
        setDoctors(MOCK_DOCTORS);
        if (queryDoctorId) setSelectedDoctorId(queryDoctorId);
        else if (MOCK_DOCTORS.length > 0) setSelectedDoctorId(MOCK_DOCTORS[0].id);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [queryDoctorId, isAuthenticated, user?.id]);

  const fetchLiveQueue = useCallback(
    async (docId: string) => {
      if (!docId) return;
      const docObj =
        doctors.find((d) => d.id === docId) ||
        MOCK_DOCTORS.find((d) => d.id === docId) ||
        MOCK_DOCTORS[0];

      try {
        setRefreshing(true);
        subscribeToDoctorQueue(docId);
        const res = await queueApi.getDoctorQueue(docId).catch(() => null);
        const apiQueue = res?.data?.success ? res.data.data : null;
        setQueueState(buildDoctorQueueState(docObj, apiQueue, user?.id));
      } catch (err) {
        console.error('Error fetching live queue:', err);
        setQueueState(buildDoctorQueueState(docObj, null, user?.id));
      } finally {
        setRefreshing(false);
      }
    },
    [doctors, subscribeToDoctorQueue, user?.id]
  );

  useEffect(() => {
    if (selectedDoctorId && doctors.length > 0) {
      fetchLiveQueue(selectedDoctorId);
    }
  }, [selectedDoctorId, doctors.length, fetchLiveQueue]);

  // Real-time update trigger
  useEffect(() => {
    if (selectedDoctorId && lastEventTimestamp) {
      fetchLiveQueue(selectedDoctorId);
    }
  }, [lastEventTimestamp, selectedDoctorId, fetchLiveQueue]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <LoadingSpinner message="Connecting to live hospital queue streams..." size="lg" />
      </div>
    );
  }

  const selectedDoctor = doctors.find((d) => d.id === selectedDoctorId) || queueState?.doctor;
  const myTokenIds = new Set(myActiveAppointments.map((a) => a.token?.id).filter(Boolean));
  const myTokenNumbers = new Set(myActiveAppointments.map((a) => a.token?.token_number).filter(Boolean));
  const activeRoom = selectedDoctor?.room_number || 'Room 204';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-50 border border-cyan-200 text-cyan-800 text-xs font-bold uppercase tracking-wider mb-2">
            <span className="w-2 h-2 rounded-full bg-cyan-500 animate-ping"></span>
            Real-Time Socket Stream
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">Live Hospital Queue Tracker</h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Select any doctor to track their live OPD queue, current token, and predicted wait time
          </p>
        </div>

        {/* Doctor Selector */}
        <div className="flex items-center gap-3">
          <select
            value={selectedDoctorId}
            onChange={(e) => {
              if (selectedDoctorId) unsubscribeFromDoctorQueue(selectedDoctorId);
              setSelectedDoctorId(e.target.value);
            }}
            className="p-3 bg-white border border-slate-200 rounded-xl text-xs sm:text-sm font-semibold text-slate-800 shadow-sm focus:ring-2 focus:ring-brand-500"
          >
            {doctors.map((d) => (
              <option key={d.id} value={d.id}>
                {d.user_name} ({d.department_name})
              </option>
            ))}
          </select>

          <button
            onClick={() => fetchLiveQueue(selectedDoctorId)}
            className="p-3 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl text-slate-600 shadow-sm transition-colors"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Quick Track My Active Tokens Banner */}
      {myActiveAppointments.length > 0 && (
        <div className="bg-gradient-to-r from-brand-50 to-cyan-50 border border-brand-200 rounded-2xl p-4 space-y-2.5">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-brand-800 flex items-center gap-1.5">
              <Ticket className="w-4 h-4 text-brand-600" />
              Your Active Tokens ({myActiveAppointments.length}) — Click to Track
            </span>
            <Link to="/patient/dashboard" className="text-xs font-bold text-brand-700 hover:underline">
              View in Dashboard &rarr;
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {myActiveAppointments.map((appt) => {
              const isSelected = appt.doctor_id === selectedDoctorId;
              return (
                <button
                  key={appt.id}
                  type="button"
                  onClick={() => setSelectedDoctorId(appt.doctor_id)}
                  className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                    isSelected
                      ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-brand-300'
                  }`}
                >
                  <span className={`font-mono px-2 py-0.5 rounded-md ${isSelected ? 'bg-white/20 text-white' : 'bg-brand-50 text-brand-700'}`}>
                    {appt.token?.token_number || '—'}
                  </span>
                  <span>{appt.doctor_name || 'Doctor'}</span>
                  <span className={`text-[10px] flex items-center gap-1 ${isSelected ? 'text-cyan-100' : 'text-slate-400'}`}>
                    <Clock className="w-3 h-3" /> {appt.appointment_time}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Top Highlight Stats */}
      {queueState && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {/* Current Serving Token */}
          <div className="bg-gradient-to-br from-brand-600 to-cyan-700 text-white p-6 rounded-3xl shadow-lg space-y-1">
            <span className="text-xs font-bold uppercase text-cyan-200">Current in Room</span>
            <div className="text-4xl font-black tracking-tight font-mono my-1">
              {queueState.currentToken ? queueState.currentToken.token_number : 'None'}
            </div>
            <span className="text-[11px] text-cyan-100 flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              {queueState.currentToken ? 'Consultation Active' : 'Waiting for next patient'}
            </span>
          </div>

          {/* Waiting Patients */}
          <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-1">
            <span className="text-xs font-bold uppercase text-slate-400">Waiting Patients</span>
            <div className="text-4xl font-black text-slate-900 my-1 font-mono">
              {queueState.waitingCount}
            </div>
            <span className="text-[11px] text-slate-500">In line for consultation</span>
          </div>

          {/* Estimated Next Wait */}
          <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-1">
            <span className="text-xs font-bold uppercase text-slate-400">Avg Consult Speed</span>
            <div className="text-4xl font-black text-brand-700 my-1 font-mono">
              {queueState.averageWaitTime} <span className="text-xs font-semibold text-slate-400">min</span>
            </div>
            <span className="text-[11px] text-slate-500">Calculated per patient</span>
          </div>

          {/* Completed Consultations */}
          <div className="bg-white border border-slate-200 p-6 rounded-3xl shadow-sm space-y-1">
            <span className="text-xs font-bold uppercase text-slate-400">Completed Today</span>
            <div className="text-4xl font-black text-emerald-600 my-1 font-mono">
              {queueState.completedCount}
            </div>
            <span className="text-[11px] text-slate-500">Patients served today</span>
          </div>
        </div>
      )}

      {/* Live Waiting Queue List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6 sm:p-8">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-5 h-5 text-brand-600" />
            Live Queue Sequence for {selectedDoctor?.user_name}
          </h3>
          <span className="text-xs text-brand-600 font-semibold bg-brand-50 px-3 py-1 rounded-full border border-brand-100 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5" /> {activeRoom}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-slate-500 uppercase text-[11px] tracking-wider font-bold">
                <th className="py-3.5 px-4">Queue Pos</th>
                <th className="py-3.5 px-4">Token Number</th>
                <th className="py-3.5 px-4">Patient Name</th>
                <th className="py-3.5 px-4">Priority</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Smart Predicted Wait</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {!queueState || queueState.tokens.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    No active tokens in this doctor&apos;s queue today.
                  </td>
                </tr>
              ) : (
                queueState.tokens.map((tok, idx) => {
                  const isCurrent = tok.status === 'CALLED' || tok.status === 'IN_CONSULTATION';
                  const isMine = myTokenIds.has(tok.id) || myTokenNumbers.has(tok.token_number);
                  return (
                    <tr
                      key={tok.id}
                      className={`hover:bg-slate-50/80 transition-colors ${
                        isMine
                          ? 'bg-cyan-50/80 font-bold ring-1 ring-inset ring-cyan-200'
                          : isCurrent
                          ? 'bg-brand-50/60 font-bold'
                          : ''
                      }`}
                    >
                      <td className="py-3.5 px-4 font-mono text-slate-500">
                        {isCurrent ? (
                          <span className="inline-flex items-center gap-1 text-rose-600 font-bold">
                            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
                            NOW
                          </span>
                        ) : (
                          `#${idx + 1}`
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-lg font-mono font-bold ${
                            isCurrent
                              ? 'bg-brand-600 text-white shadow-sm'
                              : isMine
                              ? 'bg-cyan-600 text-white shadow-sm'
                              : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          {tok.token_number}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-slate-900">
                        <div className="flex items-center gap-2">
                          <span>{tok.patient_name || 'Patient'}</span>
                          {isMine && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-cyan-600 text-white">
                              YOUR TOKEN
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge priority={tok.priority} size="sm" />
                      </td>
                      <td className="py-3.5 px-4">
                        <StatusBadge status={tok.status} size="sm" />
                      </td>
                      <td className="py-3.5 px-4">
                        {isCurrent ? (
                          <span className="text-rose-600 font-bold">In Room Now</span>
                        ) : tok.status === 'COMPLETED' ? (
                          <span className="text-slate-400">Completed</span>
                        ) : (
                          <span className="text-brand-700 font-bold font-mono">
                            ~{tok.estimated_wait} min
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
