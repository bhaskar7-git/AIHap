import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  Calendar,
  Layers,
  Clock,
  MapPin,
  Stethoscope,
  Activity,
  Plus,
  ArrowRight,
  RefreshCw,
  Zap,
  Ticket
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { useSocket } from '../../context/SocketContext.js';
import { appointmentApi, queueApi, doctorApi } from '../../services/api.js';
import { Appointment, QueueState } from '../../types/index.js';
import { TokenCard } from '../../components/queue/TokenCard.js';
import { QueueProgressBar } from '../../components/queue/QueueProgressBar.js';
import { LoadingSpinner } from '../../components/common/LoadingSpinner.js';
import { StatusBadge } from '../../components/common/StatusBadge.js';
import {
  MOCK_DOCTORS,
  buildDoctorQueueState,
  cancelLocalAppointment,
  mergeAppointmentsWithLocal,
  mergeDoctorsWithMock,
} from '../../constants/mockHospitalData.js';

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const { subscribeToDoctorQueue, lastEventTimestamp } = useSocket();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeAppointment, setActiveAppointment] = useState<Appointment | null>(null);
  const [activeQueue, setActiveQueue] = useState<QueueState | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchDashboardData = useCallback(async () => {
    try {
      const [apptRes, docRes] = await Promise.all([
        appointmentApi.getAll().catch(() => null),
        doctorApi.getAll().catch(() => null),
      ]);

      const apiAppts = apptRes?.data?.success ? apptRes.data.data : [];
      const appts = mergeAppointmentsWithLocal(apiAppts, user?.id);
      setAppointments(appts);

      const allDocs = mergeDoctorsWithMock(docRes?.data?.success ? docRes.data.data : []);

      // Prioritize active waiting/called/in-consultation appointments
      const active =
        appts.find(
          (a) =>
            a.status === 'WAITING' ||
            a.status === 'CALLED' ||
            a.status === 'IN_CONSULTATION' ||
            a.status === 'BOOKED'
        ) || (appts.length > 0 ? appts[0] : null);

      setActiveAppointment(active);

      if (active?.doctor_id) {
        subscribeToDoctorQueue(active.doctor_id);
        const queueRes = await queueApi.getDoctorQueue(active.doctor_id).catch(() => null);
        const apiQueue = queueRes?.data?.success ? queueRes.data.data : null;
        const docObj =
          allDocs.find((d) => d.id === active.doctor_id) ||
          MOCK_DOCTORS[0];
        setActiveQueue(buildDoctorQueueState(docObj, apiQueue, user?.id));
      } else {
        setActiveQueue(null);
      }
    } catch (err) {
      console.error('Error loading patient dashboard:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [subscribeToDoctorQueue, user?.id]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // When a socket event arrives, refresh queue state
  useEffect(() => {
    if (activeAppointment?.doctor_id && lastEventTimestamp) {
      fetchDashboardData();
    }
  }, [lastEventTimestamp, activeAppointment?.doctor_id, fetchDashboardData]);

  const handleCancelAppointment = async (targetId?: string) => {
    const idToCancel = targetId || activeAppointment?.id;
    if (!idToCancel) return;
    if (window.confirm('Are you sure you want to cancel this appointment and token?')) {
      if (idToCancel.startsWith('local-appt-')) {
        cancelLocalAppointment(idToCancel);
        fetchDashboardData();
        return;
      }
      try {
        await appointmentApi.cancel(idToCancel);
        fetchDashboardData();
      } catch (err) {
        console.error('Cancel appointment error:', err);
      }
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16">
        <LoadingSpinner message="Loading your patient dashboard..." size="lg" />
      </div>
    );
  }

  // Calculate dynamic stats for active token
  const currentTokenNumber = activeQueue?.currentToken?.token_number || 'Q-101';
  let patientsAhead = 0;

  if (activeQueue && activeAppointment?.token) {
    const myTokenId = activeAppointment.token.id;
    const waitingTokens = activeQueue.tokens.filter((t) => t.status === 'WAITING');
    const idx = waitingTokens.findIndex(
      (t) => t.id === myTokenId || t.token_number === activeAppointment.token?.token_number
    );
    if (idx !== -1) {
      patientsAhead = idx + (activeQueue.currentToken ? 1 : 0);
    }
  }

  const activeBookings = appointments.filter(
    (a) =>
      a.status === 'WAITING' ||
      a.status === 'BOOKED' ||
      a.status === 'CALLED' ||
      a.status === 'IN_CONSULTATION'
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-brand-700 via-cyan-700 to-teal-700 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 z-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-white text-xs font-bold backdrop-blur-sm">
            <Activity className="w-3.5 h-3.5" />
            Patient Health Console
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            Welcome, {user?.name}!
          </h1>
          <p className="text-white/80 text-sm max-w-xl">
            Track your digital appointments, watch live doctor queue progression in real time, and arrive right on time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 z-10">
          <button
            onClick={() => {
              setRefreshing(true);
              fetchDashboardData();
            }}
            className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-2xl backdrop-blur-md transition-colors"
            title="Refresh Live Data"
          >
            <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
          </button>

          <Link
            to="/patient/book-token"
            className="px-4 py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-2xl shadow-lg transition-all flex items-center gap-2 text-sm ring-2 ring-rose-400 animate-pulse"
          >
            <Zap className="w-4 h-4" /> 🚨 Emergency Token
          </Link>

          <Link
            to="/patient/book-token"
            className="px-5 py-3 bg-white hover:bg-slate-50 text-brand-800 font-bold rounded-2xl shadow-lg transition-all flex items-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" /> Book New Token
          </Link>
        </div>
      </div>

      {/* Main Content Area */}
      {activeAppointment && activeAppointment.token ? (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left Column: Big Token Card */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-brand-500 animate-ping"></span>
                  Active Digital Token &amp; Live Status
                </h2>
                <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Real-Time Sync Active
                </span>
              </div>

              <TokenCard
                token={activeAppointment.token}
                appointment={activeAppointment}
                currentTokenNumber={currentTokenNumber}
                patientsAhead={patientsAhead}
                onCancel={() => handleCancelAppointment(activeAppointment.id)}
              />

              {/* Queue Progress Bar */}
              <QueueProgressBar
                currentStep={(activeQueue?.completedCount || 0) + (activeQueue?.currentToken ? 1 : 0)}
                totalTokens={activeQueue?.totalToday || 10}
                yourTokenNumber={activeAppointment.token.token_number}
                currentTokenNumber={currentTokenNumber}
              />
            </div>

            {/* Right Column: Quick Info & Actions */}
            <div className="lg:col-span-4 space-y-6">
              {/* Doctor & Room Card */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                  <Stethoscope className="w-4 h-4 text-brand-600" />
                  Doctor On Duty
                </h3>

                <div className="p-4 bg-slate-50 rounded-2xl space-y-2 text-xs">
                  <p className="font-bold text-sm text-slate-800">{activeAppointment.doctor_name || 'Dr. Ravi Kumar'}</p>
                  <p className="text-slate-500">{activeAppointment.specialization || 'General Physician'}</p>
                  <div className="pt-2 border-t border-slate-200 flex justify-between text-slate-600">
                    <span>Room:</span>
                    <strong className="text-brand-700">{activeAppointment.token.room_number || activeQueue?.doctor?.room_number || 'Room 204'}</strong>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Avg Consult:</span>
                    <strong>{activeQueue?.averageWaitTime || 10} min</strong>
                  </div>
                </div>

                <Link
                  to={`/patient/queue?doctor=${activeAppointment.doctor_id}`}
                  className="w-full py-2.5 bg-brand-50 hover:bg-brand-100 text-brand-700 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Layers className="w-4 h-4" /> View Full Doctor Queue
                </Link>
              </div>

              {/* Quick Health Actions */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <h3 className="font-bold text-sm text-slate-900">Quick Shortcuts</h3>
                <div className="space-y-2">
                  <Link
                    to="/patient/hospitals"
                    className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-xl text-xs font-semibold text-slate-700 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-cyan-600" /> Hospital Info
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </Link>

                  <Link
                    to="/patient/appointments"
                    className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-xl text-xs font-semibold text-slate-700 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-brand-600" /> Appointment History
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </Link>

                  <Link
                    to="/qr-register"
                    className="flex items-center justify-between p-3 bg-slate-50 hover:bg-slate-100 rounded-xl text-xs font-semibold text-slate-700 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <Activity className="w-4 h-4 text-emerald-600" /> Hospital Lobby QR
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* All Booked Token Bookings List */}
          {activeBookings.length > 0 && (
            <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Ticket className="w-5 h-5 text-brand-600" />
                  Your Token Bookings ({activeBookings.length})
                </h3>
                <Link to="/patient/appointments" className="text-xs font-bold text-brand-600 hover:underline">
                  View Full History &rarr;
                </Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {activeBookings.map((appt) => (
                  <div
                    key={appt.id}
                    className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-3 flex flex-col justify-between"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-11 h-11 rounded-xl bg-brand-600 text-white font-mono font-black text-sm flex items-center justify-center flex-shrink-0">
                          {appt.token?.token_number || '—'}
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-sm text-slate-900 truncate">{appt.doctor_name}</p>
                          <p className="text-[11px] text-slate-500 truncate">
                            {appt.department_name || appt.specialization}
                          </p>
                        </div>
                      </div>
                      <StatusBadge status={appt.status} size="sm" />
                    </div>

                    <div className="text-xs text-slate-600 flex items-center justify-between pt-2 border-t border-slate-200/80">
                      <span>{appt.appointment_date} • {appt.appointment_time}</span>
                      <span className="font-semibold text-brand-700">
                        {appt.token?.room_number || 'Room 204'}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        to={`/patient/queue?doctor=${appt.doctor_id}`}
                        className="flex-1 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl text-xs text-center transition-colors"
                      >
                        Track Queue
                      </Link>
                      <button
                        type="button"
                        onClick={() => handleCancelAppointment(appt.id)}
                        className="px-3 py-2 bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 font-bold rounded-xl text-xs transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Empty State: No active token */
        <div className="bg-white rounded-3xl border border-slate-200 p-8 sm:p-12 text-center space-y-6 max-w-xl mx-auto shadow-sm">
          <div className="w-16 h-16 rounded-3xl bg-brand-50 text-brand-600 mx-auto flex items-center justify-center">
            <Calendar className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-900">No Active Appointments Today</h3>
            <p className="text-xs sm:text-sm text-slate-500">
              You do not have any digital token queued. Book an appointment with our specialist doctors in seconds.
            </p>
          </div>
          <Link
            to="/patient/book-token"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-2xl shadow-md transition-all text-sm"
          >
            <Sparkles className="w-4 h-4" />
            Book Digital Token
          </Link>
        </div>
      )}
    </div>
  );
};
