import { Request, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { store } from '../db/store.js';
import { Doctor, Department, User } from '../types/index.js';
import {
  buildDoctorFromLocalUser,
  findLocalUserById,
  getRegisteredLocalUsers,
  updateLocalUserRecord,
  upsertLocalUserRecord,
} from './authController.js';

export const getDepartments = async (req: Request, res: Response): Promise<void> => {
  try {
    const { hospitalId } = req.query;
    const departments = await store.getAllDepartments(hospitalId as string | undefined);
    res.status(200).json({ success: true, count: departments.length, data: departments });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createDepartment = async (req: Request, res: Response): Promise<void> => {
  try {
    const { hospital_id, name, description } = req.body;
    if (!hospital_id || !name) {
      res.status(400).json({ success: false, message: 'Hospital ID and Department Name are required.' });
      return;
    }

    const newDept: Department = {
      id: uuidv4(),
      hospital_id,
      name,
      description: description || '',
      created_at: new Date().toISOString(),
    };

    await store.createDepartment(newDept);
    res.status(201).json({ success: true, data: newDept });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDoctors = async (req: Request, res: Response): Promise<void> => {
  try {
    const { departmentId, hospitalId, search } = req.query;
    const supaDoctors = await store
      .getAllDoctors(departmentId as string | undefined, hospitalId as string | undefined)
      .catch(() => [] as Doctor[]);

    const docMap = new Map<string, Doctor>();
    for (const d of supaDoctors) {
      docMap.set(d.id, d);
    }

    const localDoctors = getRegisteredLocalUsers()
      .filter((u) => u.role === 'DOCTOR')
      .map(buildDoctorFromLocalUser);

    for (const ld of localDoctors) {
      const exists = Array.from(docMap.values()).some(
        (d) =>
          d.user_id === ld.user_id ||
          d.id === ld.id ||
          d.user_name?.toLowerCase().trim() === ld.user_name?.toLowerCase().trim()
      );
      if (!exists) {
        if (departmentId && ld.department_id !== departmentId) continue;
        docMap.set(ld.id, ld);
      }
    }

    let doctors = Array.from(docMap.values());

    if (search && typeof search === 'string' && search.trim() !== '') {
      const q = search.toLowerCase().trim();
      const qNoPrefix = q.replace(/^dr\.?\s*/, '');
      doctors = doctors.filter((d) =>
        (d.user_name && (d.user_name.toLowerCase().includes(q) || (qNoPrefix && d.user_name.toLowerCase().includes(qNoPrefix)))) ||
        (d.specialization && d.specialization.toLowerCase().includes(q)) ||
        (d.department_name && d.department_name.toLowerCase().includes(q)) ||
        (d.hospital_name && d.hospital_name.toLowerCase().includes(q))
      );
    }

    res.status(200).json({ success: true, count: doctors.length, data: doctors });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getDoctorById = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    let doctor: Doctor | null = null;
    try {
      doctor = await store.getDoctorById(id);
    } catch { /* fallback to local */ }

    if (!doctor) {
      const localDoc = findLocalUserById(id);
      if (localDoc && localDoc.role === 'DOCTOR') {
        doctor = buildDoctorFromLocalUser(localDoc);
      }
    }

    if (!doctor) {
      res.status(404).json({ success: false, message: 'Doctor not found.' });
      return;
    }
    res.status(200).json({ success: true, data: doctor });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateDoctor = async (req: Request, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const {
      available,
      average_consultation_time,
      specialization,
      qualification,
      name,
      phone,
      department_name,
    } = req.body;

    let updated: Doctor | null = null;
    try {
      updated = await store.updateDoctor(id, {
        ...(typeof available === 'boolean' ? { available } : {}),
        ...(average_consultation_time ? { average_consultation_time: parseInt(average_consultation_time, 10) } : {}),
        ...(specialization ? { specialization: String(specialization).trim() } : {}),
        ...(qualification ? { qualification: String(qualification).trim() } : {}),
      });
      if (updated?.user_id && (name || phone !== undefined)) {
        await store.updateUserProfile(updated.user_id, {
          ...(name ? { name: String(name).trim() } : {}),
          ...(phone !== undefined ? { phone: String(phone).replace(/\D/g, '').slice(-10) } : {}),
        });
        updated = await store.getDoctorById(id);
      }
    } catch { /* ignore if Supabase doesn't have this doctor row */ }

    const localTargetId = updated?.user_id || id;
    const updatedLocal = updateLocalUserRecord(localTargetId, {
      ...(name ? { name: String(name).trim() } : {}),
      ...(phone !== undefined ? { phone: String(phone).replace(/\D/g, '').slice(-10) } : {}),
      ...(specialization ? { specialization: String(specialization).trim() } : {}),
      ...(qualification ? { qualification: String(qualification).trim() } : {}),
      ...(department_name ? { department_name: String(department_name).trim() } : {}),
      ...(average_consultation_time ? { average_consultation_time: parseInt(average_consultation_time, 10) } : {}),
      ...(typeof available === 'boolean' ? { available } : {}),
    });

    const result = updated || (updatedLocal ? buildDoctorFromLocalUser(updatedLocal) : null);

    if (!result) {
      res.status(404).json({ success: false, message: 'Doctor not found.' });
      return;
    }

    res.status(200).json({ success: true, data: result });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createDoctor = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, password, hospital_id, department_id, specialization, qualification, average_consultation_time } = req.body;

    if (!name || !email || !phone || !password || !hospital_id || !department_id) {
      res.status(400).json({ success: false, message: 'Missing required doctor fields.' });
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const cleanEmail = email.toLowerCase().trim();
    const user: User = {
      id: uuidv4(),
      name,
      email: cleanEmail,
      phone,
      password_hash,
      role: 'DOCTOR',
      created_at: new Date().toISOString(),
    };

    upsertLocalUserRecord({
      id: user.id,
      name: user.name,
      email: cleanEmail,
      phone: user.phone,
      role: 'DOCTOR',
      password_hash,
      created_at: user.created_at,
      specialization: specialization || 'Specialist',
      qualification: qualification || 'MBBS, MD',
      hospital_name: 'City Care Hospital',
      average_consultation_time: average_consultation_time ? parseInt(average_consultation_time, 10) : 10,
    });

    try {
      await store.createUser(user);
    } catch (e) {
      console.warn('[Doctor] Supabase profile upsert skipped:', (e as any)?.message);
    }

    const doctor: Doctor = {
      id: uuidv4(),
      user_id: user.id,
      hospital_id,
      department_id,
      specialization: specialization || 'Specialist',
      qualification: qualification || 'MBBS, MD',
      average_consultation_time: average_consultation_time ? parseInt(average_consultation_time, 10) : 10,
      available: true,
      created_at: new Date().toISOString(),
    };

    await store.createDoctor(doctor);
    const enriched = await store.getDoctorById(doctor.id);

    res.status(201).json({ success: true, data: enriched });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
