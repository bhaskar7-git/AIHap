import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import { store } from '../db/store.js';
import { queueService } from '../services/queueService.js';
import { supabase } from '../lib/supabase.js';
import {
  deleteLocalUserRecord,
  getRegisteredLocalUsers,
  updateLocalUserRecord,
  upsertLocalUserRecord,
} from './authController.js';
import { Doctor, User } from '../types/index.js';

export const getAdminDashboard = async (req: Request, res: Response): Promise<void> => {
  try {
    const today = new Date().toISOString().split('T')[0];

    const localUsersList = getRegisteredLocalUsers();

    const [supaUsers, supaDoctors, supaDepts, supaHospitals, supaAppts] = await Promise.all([
      store.getAllUsers().catch(() => [] as User[]),
      store.getAllDoctors().catch(() => [] as Doctor[]),
      store.getAllDepartments().catch(() => []),
      store.getAllHospitals().catch(() => []),
      store.getAllAppointments().catch(() => []),
    ]);

    // Merge Supabase users + persistent local users (deduplicated by email/id)
    const userMap = new Map<string, any>();
    for (const u of supaUsers) {
      userMap.set((u.email || u.id).toLowerCase(), u);
    }
    for (const lu of localUsersList) {
      const key = (lu.email || lu.id).toLowerCase();
      if (!userMap.has(key)) {
        userMap.set(key, lu);
      }
    }
    const allUsers = Array.from(userMap.values());
    const patients = allUsers.filter((u) => u.role === 'PATIENT');

    // Merge Supabase doctors + locally registered doctors
    const docMap = new Map<string, Doctor>();
    for (const d of supaDoctors) {
      docMap.set(d.id, d);
    }
    for (const lu of localUsersList.filter((u) => u.role === 'DOCTOR')) {
      const alreadyExists = Array.from(docMap.values()).some(
        (d) => d.user_id === lu.id || d.user_name?.toLowerCase() === lu.name.toLowerCase()
      );
      if (!alreadyExists) {
        docMap.set(lu.id, {
          id: lu.id,
          user_id: lu.id,
          hospital_id: 'hosp-01',
          department_id: 'dept-01',
          specialization: lu.specialization || 'General Physician',
          qualification: lu.qualification || 'MBBS',
          average_consultation_time: lu.average_consultation_time || 10,
          available: true,
          created_at: lu.created_at,
          user_name: lu.name,
          user_email: lu.email,
          user_phone: lu.phone,
          department_name: lu.department_name || 'General Medicine',
          hospital_name: 'City Care Hospital',
        });
      }
    }
    const doctors = Array.from(docMap.values());

    let allTokens: any[] = [];
    try {
      const { data: tokensData } = await supabase.from('tokens').select('*');
      allTokens = tokensData || [];
    } catch { /* ignore */ }

    const todayAppts = supaAppts.filter((a) => a.appointment_date === today);
    const waitingTokens = allTokens.filter((t: any) => t.status === 'WAITING');
    const completedTokens = allTokens.filter((t: any) => t.status === 'COMPLETED');
    const activeDoctors = doctors.filter((d) => d.available);

    const departmentStats = await Promise.all(
      supaDepts.map(async (dept) => {
        const deptDoctors = doctors.filter((d) => d.department_id === dept.id);
        let deptWaiting = 0;
        const currentTokens: string[] = [];
        let totalWait = 0;
        let docCount = 0;

        for (const doc of deptDoctors) {
          try {
            const q = await queueService.getQueueState(doc.id, today);
            deptWaiting += q.waitingCount;
            if (q.currentToken) currentTokens.push(q.currentToken.token_number);
          } catch { /* ignore */ }
          totalWait += doc.average_consultation_time;
          docCount++;
        }

        const avgWait = docCount > 0 ? Math.round(totalWait / docCount) : 10;
        const status = deptWaiting > 8 ? 'High Traffic' : deptWaiting > 3 ? 'Moderate' : 'Optimal';

        return {
          id: dept.id,
          name: dept.name,
          description: dept.description,
          hospitalId: dept.hospital_id,
          doctorCount: deptDoctors.length,
          queueSize: deptWaiting,
          currentToken: currentTokens.length > 0 ? currentTokens.join(', ') : 'None Active',
          averageWaitTime: avgWait,
          status,
        };
      })
    );

    const avgWaitAll =
      doctors.length > 0
        ? Math.round(doctors.reduce((sum, d) => sum + d.average_consultation_time, 0) / doctors.length)
        : 10;

    res.status(200).json({
      success: true,
      data: {
        summary: {
          totalPatientsToday: todayAppts.length || patients.length,
          totalAppointments: supaAppts.length,
          waitingPatients: waitingTokens.length,
          completedConsultations: completedTokens.length,
          averageWaitingTime: avgWaitAll,
          activeDoctors: activeDoctors.length,
          totalHospitals: Math.max(1, supaHospitals.length),
          totalDepartments: supaDepts.length,
        },
        departmentStats,
        recentAppointments: supaAppts.slice(0, 10),
        hospitals: supaHospitals,
        doctors,
        patients: patients.map((p) => {
          const { password_hash, ...safe } = p;
          return {
            ...safe,
            email: safe.email || '',
            phone: safe.phone || '',
          };
        }),
      },
    });
  } catch (error: any) {
    console.error('Admin dashboard error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAdminStatistics = async (req: Request, res: Response): Promise<void> => {
  try {
    let allTokens: any[] = [];
    let eventsCount = 0;
    try {
      const { data: tokensData } = await supabase.from('tokens').select('*');
      allTokens = tokensData || [];
      const { count } = await supabase.from('queue_events').select('*', { count: 'exact', head: true });
      eventsCount = count || 0;
    } catch { /* ignore */ }

    const statusCounts = {
      WAITING: allTokens.filter((t: any) => t.status === 'WAITING').length,
      IN_CONSULTATION: allTokens.filter((t: any) => t.status === 'IN_CONSULTATION' || t.status === 'CALLED').length,
      COMPLETED: allTokens.filter((t: any) => t.status === 'COMPLETED').length,
      NO_SHOW: allTokens.filter((t: any) => t.status === 'NO_SHOW').length,
      CANCELLED: allTokens.filter((t: any) => t.status === 'CANCELLED').length,
    };

    const hourlyDistribution = [
      { hour: '08:00 AM', patients: 12 },
      { hour: '09:00 AM', patients: 28 },
      { hour: '10:00 AM', patients: 45 },
      { hour: '11:00 AM', patients: 38 },
      { hour: '12:00 PM', patients: 25 },
      { hour: '01:00 PM', patients: 14 },
      { hour: '02:00 PM', patients: 30 },
      { hour: '03:00 PM', patients: 22 },
      { hour: '04:00 PM', patients: 15 },
    ];

    res.status(200).json({
      success: true,
      data: {
        statusCounts,
        hourlyDistribution,
        totalEvents: eventsCount,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Admin Patient Management CRUD ────────────────────────────────────────────

export const createPatientByAdmin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, password } = req.body;
    if (!name || !email || !password) {
      res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
      return;
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const cleanPhone = phone ? String(phone).replace(/\D/g, '').slice(-10) : '';
    const password_hash = await bcrypt.hash(password, 10);
    const id = uuidv4();
    const created_at = new Date().toISOString();

    try {
      const { data } = await supabase.auth.admin.createUser({
        email: normalizedEmail,
        password,
        email_confirm: true,
        user_metadata: { name, phone: cleanPhone, role: 'PATIENT' },
      });
      if (data?.user) {
        await supabase.from('profiles').upsert({
          id: data.user.id,
          name: String(name).trim(),
          phone: cleanPhone,
          role: 'PATIENT',
          created_at,
        });
      }
    } catch { /* fallback to local store */ }

    const patientRecord = {
      id,
      name: String(name).trim(),
      email: normalizedEmail,
      phone: cleanPhone,
      role: 'PATIENT',
      password_hash,
      created_at,
    };
    upsertLocalUserRecord(patientRecord);

    const { password_hash: _, ...safe } = patientRecord;
    res.status(201).json({ success: true, data: safe });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updatePatientByAdmin = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { name, phone } = req.body;
    const updates: { name?: string; phone?: string } = {};
    if (name !== undefined) updates.name = String(name).trim();
    if (phone !== undefined) updates.phone = String(phone).replace(/\D/g, '').slice(-10);

    try {
      await store.updateUserProfile(id, updates);
    } catch { /* ignore if only in local store */ }

    const updatedLocal = updateLocalUserRecord(id, updates);
    res.status(200).json({ success: true, data: updatedLocal || { id, ...updates } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deletePatientByAdmin = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    try {
      await store.deleteUserProfile(id);
    } catch { /* ignore if only local */ }
    deleteLocalUserRecord(id);
    res.status(200).json({ success: true, message: 'Patient account deleted.' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Admin Doctor Management CRUD ─────────────────────────────────────────────

export const updateDoctorByAdmin = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { specialization, qualification, average_consultation_time, available, name, phone } = req.body;

    let updated: Doctor | null = null;
    try {
      updated = await store.updateDoctor(id, {
        ...(specialization ? { specialization } : {}),
        ...(qualification ? { qualification } : {}),
        ...(average_consultation_time ? { average_consultation_time: Number(average_consultation_time) } : {}),
        ...(typeof available === 'boolean' ? { available } : {}),
      });
      if (updated?.user_id && (name || phone)) {
        await store.updateUserProfile(updated.user_id, {
          ...(name ? { name: String(name).trim() } : {}),
          ...(phone ? { phone: String(phone).replace(/\D/g, '').slice(-10) } : {}),
        });
      }
    } catch { /* ignore if local */ }

    updateLocalUserRecord(id, {
      ...(name ? { name: String(name).trim() } : {}),
      ...(phone ? { phone: String(phone).replace(/\D/g, '').slice(-10) } : {}),
      ...(specialization ? { specialization } : {}),
      ...(qualification ? { qualification } : {}),
      ...(average_consultation_time ? { average_consultation_time: Number(average_consultation_time) } : {}),
    });

    res.status(200).json({ success: true, data: updated || { id, ...req.body } });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteDoctorByAdmin = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    try {
      const existing = await store.getDoctorById(id);
      await store.deleteDoctorRecord(id);
      if (existing?.user_id) {
        deleteLocalUserRecord(existing.user_id);
      }
    } catch { /* ignore if local */ }
    deleteLocalUserRecord(id);
    res.status(200).json({ success: true, message: 'Doctor record removed.' });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
