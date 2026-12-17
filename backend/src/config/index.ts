import dotenv from 'dotenv';
dotenv.config();

export const config = {
  PORT: process.env.PORT ? parseInt(process.env.PORT, 10) : 5000,
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  SUPABASE_URL: process.env.SUPABASE_URL || '',
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || '',
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  GROQ_API_KEY: process.env.GROQ_API_KEY || '',
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'sq-jwt-$3cr3t-2026-!xP@9mNvLqZ',
  // Authorized Admin credentials & key — validated server-side only, never sent to the browser
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'admin@smartqueue.com',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || 'Admin@123',
  ADMIN_REGISTRATION_KEY: process.env.ADMIN_REGISTRATION_KEY || 'Admin@123',
  ADMIN_ACCESS_KEY: process.env.ADMIN_ACCESS_KEY || process.env.ADMIN_REGISTRATION_KEY || 'Admin@123',
};


