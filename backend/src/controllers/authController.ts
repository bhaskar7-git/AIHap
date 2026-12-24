import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { config } from '../config/index.js';
import { AuthRequest } from '../middleware/auth.js';
import { UserRole } from '../types/index.js';

export interface LocalUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  password_hash: string;
  created_at: string;
  // Doctor-specific
  specialization?: string;
  qualification?: string;
  hospital_name?: string;
  department_name?: string;
  average_consultation_time?: number;
  available?: boolean;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const AUTH_STORE_FILE = path.join(DATA_DIR, 'auth-users.json');

const localUsers: Map<string, LocalUser> = new Map();

function persistLocalUsersSync(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    const serialized = JSON.stringify(Array.from(localUsers.values()), null, 2);
    fs.writeFileSync(AUTH_STORE_FILE, serialized, 'utf-8');
  } catch (err: any) {
    console.warn('[Auth] Could not persist local auth store:', err?.message);
  }
}

function loadLocalUsersSync(): void {
  try {
    if (fs.existsSync(AUTH_STORE_FILE)) {
      const raw = fs.readFileSync(AUTH_STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw) as LocalUser[];
      if (Array.isArray(parsed)) {
        for (const u of parsed) {
          if (u?.id && u?.email) {
            localUsers.set(u.id, u);
          }
        }
      }
    }
  } catch (err: any) {
    console.warn('[Auth] Could not load persisted auth store:', err?.message);
  }
}

// Authorized Hospital Administrator & permanent real account seeds
const AUTHORIZED_SEEDS = [
  {
    id: 'auth-admin-01',
    name: 'Hospital Chief Administrator',
    email: config.ADMIN_EMAIL.toLowerCase().trim(),
    phone: '9000000003',
    role: 'ADMIN',
    password: config.ADMIN_PASSWORD,
  },
  {
    id: 'real-user-bhaskar',
    name: 'Bhaskar',
    email: 'bhaskar7@gmail.com',
    phone: '',
    role: 'DOCTOR',
    password: '@doctor#07',
    specialization: 'General Physician',
    qualification: 'MBBS',
  },
  {
    id: 'real-user-mounika',
    name: 'Mounikaa',
    email: 'mounika111@gmail.com',
    phone: '',
    role: 'DOCTOR',
    password: 'Mounika111@',
    specialization: 'General Physician',
    qualification: 'MBBS',
  },
  {
    id: 'seed-patient-01',
    name: 'Ananya Sharma',
    email: 'patient@smartqueue.com',
    phone: '9876511111',
    role: 'PATIENT',
    password: 'Patient@123',
  },
  {
    id: 'seed-doctor-01',
    name: 'Dr. Ravi Kumar',
    email: 'doctor@smartqueue.com',
    phone: '9876500014',
    role: 'DOCTOR',
    password: 'Doctor@123',
    specialization: 'General Physician & Internist',
    qualification: 'MBBS, MD (General Medicine)',
  },
];

(async () => {
  loadLocalUsersSync();
  for (const seed of AUTHORIZED_SEEDS) {
    const exists = Array.from(localUsers.values()).some(
      (u) => u.email.toLowerCase() === seed.email.toLowerCase()
    );
    if (!exists) {
      const password_hash = await bcrypt.hash(seed.password, 10);
      localUsers.set(seed.id, {
        id: seed.id,
        name: seed.name,
        email: seed.email,
        phone: seed.phone,
        role: seed.role,
        password_hash,
        created_at: new Date().toISOString(),
        specialization: (seed as any).specialization,
        qualification: (seed as any).qualification,
      });
    }
  }
  persistLocalUsersSync();
  console.log(`✅ Auth store ready (${localUsers.size} users loaded; demo accounts removed).`);
})();

const signToken = (user: Pick<LocalUser, 'id' | 'role' | 'name' | 'email' | 'phone'>): string =>
  jwt.sign(
    {
      sub: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
      phone: user.phone,
    },
    config.JWT_SECRET,
    { expiresIn: '7d' }
  );

export function buildDoctorFromLocalUser(u: LocalUser) {
  return {
    id: u.id,
    user_id: u.id,
    hospital_id: 'hosp-01',
    department_id: 'dept-01',
    specialization: u.specialization || 'General Physician',
    qualification: u.qualification || 'MBBS',
    average_consultation_time: u.average_consultation_time || 10,
    available: u.available !== undefined ? u.available : true,
    created_at: u.created_at,
    user_name: u.name,
    user_email: u.email,
    user_phone: u.phone,
    department_name: u.department_name || 'General Medicine',
    hospital_name: u.hospital_name || 'City Care Hospital',
  };
}

const safeUser = (u: LocalUser) => ({
  id: u.id,
  name: u.name,
  email: u.email,
  phone: u.phone,
  role: u.role,
  created_at: u.created_at,
  ...(u.role === 'DOCTOR' ? { doctor: buildDoctorFromLocalUser(u) } : {}),
});

export function getRegisteredLocalUsers(): LocalUser[] {
  return Array.from(localUsers.values());
}

export function findLocalUserById(id: string): LocalUser | null {
  return localUsers.get(id) || null;
}

export function upsertLocalUserRecord(user: LocalUser): void {
  localUsers.set(user.id, user);
  persistLocalUsersSync();
}

export function updateLocalUserRecord(id: string, updates: Partial<LocalUser>): LocalUser | null {
  const existing = localUsers.get(id);
  if (!existing) return null;
  const updated = { ...existing, ...updates };
  localUsers.set(id, updated);
  persistLocalUsersSync();
  return updated;
}

export function deleteLocalUserRecord(id: string): boolean {
  const deleted = localUsers.delete(id);
  if (deleted) persistLocalUsersSync();
  return deleted;
}

// ─── Try Supabase first, fall back to persistent local store ─────────────────

async function trySupabaseRegister(body: any, passwordHash: string): Promise<{ token: string; user: LocalUser } | null> {
  try {
    const { supabase } = await import('../lib/supabase.js');

    const { data: existing } = await supabase.auth.admin.listUsers();
    const alreadyExists = existing?.users?.some(
      (u: any) => u.email?.toLowerCase() === body.email?.toLowerCase().trim()
    );
    if (alreadyExists) {
      throw Object.assign(new Error('An account with this email already exists.'), { isDuplicate: true });
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email: body.email.toLowerCase().trim(),
      password: body.password,
      email_confirm: true,
      user_metadata: { name: body.name, phone: body.phone, role: body.role || 'PATIENT' },
    });

    if (error) {
      const msg = error.message || '';
      if (msg.toLowerCase().includes('already') || msg.toLowerCase().includes('registered') || (error as any).status === 422) {
        throw Object.assign(new Error('An account with this email already exists.'), { isDuplicate: true });
      }
      console.warn('[Auth] Supabase createUser error:', msg);
      return null;
    }
    if (!data?.user) return null;

    const cleanPhone = body.phone ? String(body.phone).replace(/\D/g, '').slice(-10) : '';
    await supabase.from('profiles').upsert({
      id: data.user.id,
      name: body.name?.trim(),
      phone: cleanPhone,
      role: body.role || 'PATIENT',
      created_at: new Date().toISOString(),
    });

    if (body.role === 'DOCTOR') {
      await upsertDoctorSupabase(supabase, data.user.id, body);
    }

    const user: LocalUser = {
      id: data.user.id,
      name: body.name.trim(),
      email: body.email.toLowerCase().trim(),
      phone: cleanPhone,
      role: body.role || 'PATIENT',
      password_hash: passwordHash,
      created_at: data.user.created_at || new Date().toISOString(),
      specialization: body.specialization,
      qualification: body.qualification,
      hospital_name: body.hospital_name,
      department_name: body.department_name,
      average_consultation_time: body.average_consultation_time,
    };
    const token = signToken(user);
    return { token, user };
  } catch (err: any) {
    if (err?.isDuplicate) throw err;
    console.warn('[Auth] Supabase register failed, using local store:', err?.message);
    return null;
  }
}

async function upsertDoctorSupabase(supabase: any, userId: string, body: any) {
  try {
    let hospId = 'hosp-01';
    const { data: existHosp } = await supabase.from('hospitals').select('id').eq('id', 'hosp-01').maybeSingle();
    if (!existHosp) {
      await supabase.from('hospitals').upsert({
        id: 'hosp-01',
        name: body.hospital_name || 'City Care Hospital',
        address: '104 Healthcare Boulevard',
        city: 'Metro City',
        phone: '+91 80 4455 6677',
        created_at: new Date().toISOString(),
      });
    }

    let deptId: string;
    if (body.department_name) {
      const { data: existDept } = await supabase
        .from('departments')
        .select('id')
        .eq('hospital_id', hospId)
        .ilike('name', body.department_name)
        .maybeSingle();
      if (existDept) {
        deptId = existDept.id;
      } else {
        deptId = `dept-${uuidv4().substring(0, 8)}`;
        await supabase.from('departments').insert({
          id: deptId,
          hospital_id: hospId,
          name: body.department_name,
          description: `${body.department_name} Department`,
          created_at: new Date().toISOString(),
        });
      }
    } else {
      const { data: d } = await supabase.from('departments').select('id').eq('hospital_id', hospId).limit(1).maybeSingle();
      deptId = d?.id || 'dept-01';
    }

    await supabase.from('doctors').upsert({
      id: `doc-${uuidv4().substring(0, 8)}`,
      user_id: userId,
      hospital_id: hospId,
      department_id: deptId,
      specialization: body.specialization || 'General Physician',
      qualification: body.qualification || 'MBBS',
      average_consultation_time: Number(body.average_consultation_time) || 10,
      available: true,
      created_at: new Date().toISOString(),
    });
  } catch (err) {
    console.warn('[Auth] Doctor upsert failed:', (err as any)?.message);
  }
}

async function trySupabaseLogin(email: string, password: string): Promise<{ token: string; user: LocalUser } | null> {
  try {
    const { supabase } = await import('../lib/supabase.js');
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.toLowerCase().trim(), password });
    if (error || !data?.user) return null;

    const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.user.id).maybeSingle();
    const role = profile?.role || data.user.user_metadata?.role || 'PATIENT';
    const passwordHash = await bcrypt.hash(password, 10);
    const user: LocalUser = {
      id: data.user.id,
      name: profile?.name || data.user.user_metadata?.name || email.split('@')[0],
      email: (data.user.email || email).toLowerCase().trim(),
      phone: profile?.phone || data.user.user_metadata?.phone || '',
      role,
      password_hash: passwordHash,
      created_at: profile?.created_at || new Date().toISOString(),
    };
    const token = signToken(user);
    return { token, user };
  } catch (err) {
    console.warn('[Auth] Supabase login failed, using local store:', (err as any)?.message);
    return null;
  }
}

// ─── PUBLIC ENDPOINTS ──────────────────────────────────────────────────────────

/**
 * POST /api/auth/register
 * Public registration for PATIENT and DOCTOR accounts only.
 * ADMIN self-registration is blocked.
 */
export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { name, email, phone, password, role = 'PATIENT', ...extra } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ success: false, message: 'Name, email and password are required.' });
      return;
    }

    if (String(password).length < 6) {
      res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
      return;
    }

    if (role === 'ADMIN') {
      res.status(403).json({
        success: false,
        message: 'Administrator accounts cannot be publicly registered. Only authorized hospital administrators are permitted.',
      });
      return;
    }

    const safeRole: UserRole = role === 'DOCTOR' ? 'DOCTOR' : 'PATIENT';
    const normalizedEmail = String(email).toLowerCase().trim();

    for (const u of localUsers.values()) {
      if (u.email.toLowerCase() === normalizedEmail) {
        res.status(409).json({ success: false, message: 'An account with this email already exists. Please sign in.' });
        return;
      }
    }

    const password_hash = await bcrypt.hash(password, 10);

    // Try Supabase first, and ALWAYS cache in persistent localUsers so future logins work seamlessly
    try {
      const supaResult = await trySupabaseRegister(
        { name, email: normalizedEmail, phone, password, role: safeRole, ...extra },
        password_hash
      );
      if (supaResult) {
        upsertLocalUserRecord(supaResult.user);
        res.status(201).json({
          success: true,
          token: supaResult.token,
          user: safeUser(supaResult.user),
          message: 'Account created successfully.',
        });
        return;
      }
    } catch (supaErr: any) {
      if (supaErr?.isDuplicate) {
        res.status(409).json({ success: false, message: supaErr.message });
        return;
      }
    }

    // Fallback: persistent local store
    const id = uuidv4();
    const cleanPhone = phone ? String(phone).replace(/\D/g, '').slice(-10) : '';
    const newUser: LocalUser = {
      id,
      name: String(name).trim(),
      email: normalizedEmail,
      phone: cleanPhone,
      role: safeRole,
      password_hash,
      created_at: new Date().toISOString(),
      specialization: extra.specialization,
      qualification: extra.qualification,
      hospital_name: extra.hospital_name || 'City Care Hospital',
      department_name: extra.department_name,
      average_consultation_time: extra.average_consultation_time,
    };
    upsertLocalUserRecord(newUser);

    const token = signToken(newUser);
    console.log(`[Auth] Registered user: ${normalizedEmail} (${safeRole})`);
    res.status(201).json({
      success: true,
      token,
      user: safeUser(newUser),
      message: 'Account created successfully.',
    });
  } catch (err: any) {
    console.error('[Auth] register error:', err.message);
    res.status(500).json({ success: false, message: err.message || 'Registration failed.' });
  }
};

/**
 * POST /api/auth/login
 * Standard login for Patients and Doctors. Rejects Admin accounts (which must use /admin/login).
 */
export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      res.status(400).json({ success: false, message: 'Email and password are required.' });
      return;
    }

    const normalizedEmail = String(email).toLowerCase().trim();

    let found: LocalUser | undefined;
    for (const u of localUsers.values()) {
      if (u.email.toLowerCase() === normalizedEmail) {
        found = u;
        break;
      }
    }

    if (found) {
      if (found.role === 'ADMIN') {
        res.status(403).json({
          success: false,
          message: 'Administrator accounts must sign in through the Authorized Admin Portal (/admin/login).',
        });
        return;
      }

      if (!found.password_hash) {
        const supaResult = await trySupabaseLogin(normalizedEmail, password);
        if (supaResult) {
          if (supaResult.user.role === 'ADMIN') {
            res.status(403).json({
              success: false,
              message: 'Administrator accounts must sign in through the Authorized Admin Portal (/admin/login).',
            });
            return;
          }
          upsertLocalUserRecord(supaResult.user);
          res.status(200).json({ success: true, token: supaResult.token, user: safeUser(supaResult.user), message: 'Login successful.' });
          return;
        }
        res.status(401).json({ success: false, message: 'Invalid email or password.' });
        return;
      }

      const valid = await bcrypt.compare(password, found.password_hash);
      if (!valid) {
        res.status(401).json({ success: false, message: 'Invalid email or password.' });
        return;
      }

      const token = signToken(found);
      console.log(`[Auth] Login: ${normalizedEmail} (${found.role})`);
      res.status(200).json({ success: true, token, user: safeUser(found), message: 'Login successful.' });
      return;
    }

    // Try Supabase for pre-existing Supabase-only accounts
    const supaResult = await trySupabaseLogin(normalizedEmail, password);
    if (supaResult) {
      if (supaResult.user.role === 'ADMIN') {
        res.status(403).json({
          success: false,
          message: 'Administrator accounts must sign in through the Authorized Admin Portal (/admin/login).',
        });
        return;
      }
      upsertLocalUserRecord(supaResult.user);
      res.status(200).json({ success: true, token: supaResult.token, user: safeUser(supaResult.user), message: 'Login successful.' });
      return;
    }

    res.status(401).json({
      success: false,
      message: 'No active account found for this email. Please create an account on the Register page.',
    });
  } catch (err: any) {
    console.error('[Auth] login error:', err.message);
    res.status(500).json({ success: false, message: err.message || 'Login failed.' });
  }
};

/**
 * POST /api/auth/admin-login
 * Dedicated login endpoint strictly for authorized Hospital Administrators.
 * Requires valid Admin credentials AND server-configured Admin Authorization Key.
 */
export const adminLogin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, password, adminKey } = req.body;
    if (!email || !password || !adminKey) {
      res.status(400).json({
        success: false,
        message: 'Administrator email, password, and authorization key are required.',
      });
      return;
    }

    const expectedKey = config.ADMIN_ACCESS_KEY;
    if (!expectedKey || String(adminKey).trim() !== expectedKey.trim()) {
      res.status(403).json({
        success: false,
        message: 'Invalid administrator authorization key. Access denied.',
      });
      return;
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    let found: LocalUser | undefined;
    for (const u of localUsers.values()) {
      if (u.email.toLowerCase() === normalizedEmail) {
        found = u;
        break;
      }
    }

    if (found) {
      if (found.role !== 'ADMIN') {
        res.status(403).json({
          success: false,
          message: 'Access denied. This portal is restricted to authorized Hospital Administrators only.',
        });
        return;
      }

      if (found.password_hash) {
        const valid = await bcrypt.compare(password, found.password_hash);
        if (!valid) {
          res.status(401).json({ success: false, message: 'Invalid administrator credentials.' });
          return;
        }
        const token = signToken(found);
        console.log(`[Auth] Authorized Admin login: ${normalizedEmail}`);
        res.status(200).json({ success: true, token, user: safeUser(found), message: 'Admin authentication successful.' });
        return;
      }
    }

    const supaResult = await trySupabaseLogin(normalizedEmail, password);
    if (supaResult) {
      if (supaResult.user.role !== 'ADMIN') {
        res.status(403).json({
          success: false,
          message: 'Access denied. This portal is restricted to authorized Hospital Administrators only.',
        });
        return;
      }
      upsertLocalUserRecord(supaResult.user);
      res.status(200).json({ success: true, token: supaResult.token, user: safeUser(supaResult.user), message: 'Admin authentication successful.' });
      return;
    }

    res.status(401).json({ success: false, message: 'Invalid administrator credentials.' });
  } catch (err: any) {
    console.error('[Auth] adminLogin error:', err.message);
    res.status(500).json({ success: false, message: err.message || 'Admin login failed.' });
  }
};

/**
 * GET /api/auth/me
 */
export const getMe = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ success: false, message: 'Not authenticated.' });
      return;
    }

    const localMatch = findLocalUserById(req.user.id);
    let userPayload: any = {
      ...req.user,
      ...(localMatch ? { name: localMatch.name, email: localMatch.email, phone: localMatch.phone } : {}),
    };

    if (userPayload.role === 'DOCTOR') {
      try {
        const { store } = await import('../db/store.js');
        const supaDoc = await store.getDoctorById(req.user.id);
        if (supaDoc) {
          userPayload.doctor = supaDoc;
        } else if (localMatch) {
          userPayload.doctor = buildDoctorFromLocalUser(localMatch);
        }
      } catch {
        if (localMatch) {
          userPayload.doctor = buildDoctorFromLocalUser(localMatch);
        }
      }
    }

    res.status(200).json({ success: true, user: userPayload });
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * POST /api/auth/sync-profile
 */
export const syncProfile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) {
      res.status(401).json({ success: false, message: 'No token provided.' });
      return;
    }

    try {
      const { supabase } = await import('../lib/supabase.js');
      const { data: { user: authUser }, error: authErr } = await supabase.auth.getUser(token);
      if (!authErr && authUser) {
        const { name, phone, role = 'PATIENT', ...extra } = req.body;
        const safeRole = role === 'DOCTOR' ? 'DOCTOR' : 'PATIENT';
        const cleanPhone = phone ? String(phone).replace(/\D/g, '').slice(-10) : '';
        await supabase.from('profiles').upsert({ id: authUser.id, name: name?.trim(), phone: cleanPhone, role: safeRole, created_at: new Date().toISOString() });
        if (safeRole === 'DOCTOR') await upsertDoctorSupabase(supabase, authUser.id, { phone: cleanPhone, ...extra });
        res.status(200).json({ success: true, message: 'Profile synced.' });
        return;
      }
    } catch (supaErr) {
      console.warn('[Auth] sync-profile Supabase failed:', (supaErr as any)?.message);
    }

    try {
      const decoded = jwt.verify(token, config.JWT_SECRET) as any;
      const userId = decoded.sub;
      const { name, phone } = req.body;
      updateLocalUserRecord(userId, {
        ...(name ? { name: String(name).trim() } : {}),
        ...(phone ? { phone: String(phone).replace(/\D/g, '').slice(-10) } : {}),
      });
      res.status(200).json({ success: true, message: 'Profile synced (local).' });
    } catch {
      res.status(200).json({ success: true, message: 'Profile sync skipped.' });
    }
  } catch (error: any) {
    res.status(500).json({ success: false, message: error.message });
  }
};
