import { Appointment, Department, Doctor, Hospital, QueueState, Token } from '../types/index.js';

export const SINGLE_HOSPITAL: Hospital = {
  id: 'hosp-01',
  name: 'City Care Hospital',
  address: '104 Healthcare Boulevard',
  city: 'Metro City',
  phone: '+91 80 4455 6677',
  created_at: '2026-01-01T08:00:00.000Z',
};

export const MOCK_DEPARTMENTS: Department[] = [
  { id: 'dept-01', hospital_id: 'hosp-01', name: 'General Medicine', description: 'Primary care, fever, viral infections, diabetes & preventive checkups.', created_at: '2026-01-01T08:00:00.000Z' },
  { id: 'dept-02', hospital_id: 'hosp-01', name: 'Cardiology', description: 'Heart care, ECG, hypertension, chest pain evaluation & interventional cardiology.', created_at: '2026-01-01T08:00:00.000Z' },
  { id: 'dept-03', hospital_id: 'hosp-01', name: 'Orthopedics', description: 'Bone, joint, spine, sports injuries & arthroscopy.', created_at: '2026-01-01T08:00:00.000Z' },
  { id: 'dept-04', hospital_id: 'hosp-01', name: 'Dermatology', description: 'Skin, hair, nail disorders, eczema, acne & allergy care.', created_at: '2026-01-01T08:00:00.000Z' },
  { id: 'dept-05', hospital_id: 'hosp-01', name: 'Pediatrics', description: 'Infant, child & adolescent health, growth & vaccinations.', created_at: '2026-01-01T08:00:00.000Z' },
  { id: 'dept-06', hospital_id: 'hosp-01', name: 'Neurology', description: 'Migraine, epilepsy, stroke, neuropathy & nerve disorders.', created_at: '2026-01-01T08:00:00.000Z' },
  { id: 'dept-07', hospital_id: 'hosp-01', name: 'Gastroenterology', description: 'Digestive health, acidity, liver care & endoscopy.', created_at: '2026-01-01T08:00:00.000Z' },
  { id: 'dept-08', hospital_id: 'hosp-01', name: 'ENT', description: 'Ear, nose, throat, sinusitis, vertigo & voice disorders.', created_at: '2026-01-01T08:00:00.000Z' },
  { id: 'dept-09', hospital_id: 'hosp-01', name: 'Ophthalmology', description: 'Comprehensive eye care, cataract, retina & vision testing.', created_at: '2026-01-01T08:00:00.000Z' },
  { id: 'dept-10', hospital_id: 'hosp-01', name: 'Pulmonology', description: 'Asthma, COPD, respiratory allergies & sleep apnea.', created_at: '2026-01-01T08:00:00.000Z' },
  { id: 'dept-11', hospital_id: 'hosp-01', name: 'Gynecology', description: 'Women health, prenatal care, PCOS & obstetrics.', created_at: '2026-01-01T08:00:00.000Z' },
  { id: 'dept-12', hospital_id: 'hosp-01', name: 'Endocrinology', description: 'Thyroid, diabetes management & hormonal balance.', created_at: '2026-01-01T08:00:00.000Z' },
  { id: 'dept-13', hospital_id: 'hosp-01', name: 'Psychiatry', description: 'Stress, anxiety, sleep health & behavioral wellness.', created_at: '2026-01-01T08:00:00.000Z' },
  { id: 'dept-14', hospital_id: 'hosp-01', name: 'Nephrology & Urology', description: 'Kidney care, urinary tract & renal health.', created_at: '2026-01-01T08:00:00.000Z' },
  { id: 'dept-15', hospital_id: 'hosp-01', name: 'Dental Care', description: 'Root canal, orthodontics, dental implants & oral surgery.', created_at: '2026-01-01T08:00:00.000Z' },
];

export const MOCK_DOCTORS: Doctor[] = [
  {
    id: 'doc-01',
    user_id: 'usr-doc-01',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-01',
    department_name: 'General Medicine',
    user_name: 'Dr. Ravi Kumar',
    specialization: 'Senior General Physician & Internist',
    qualification: 'MBBS, MD (General Medicine)',
    average_consultation_time: 8,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 15,
    room_number: 'Room 204',
    consultation_fee: 500,
    languages: ['English', 'Hindi', 'Kannada'],
    bio: 'Leads the OPD Internal Medicine unit at City Care Hospital, specializing in acute febrile illnesses, hypertension, and comprehensive adult care.',
    available_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:30 AM', '04:00 PM', '04:30 PM', '05:00 PM'],
    rating: 4.9,
    patients_treated: '5,400+',
  },
  {
    id: 'doc-02',
    user_id: 'usr-doc-02',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-01',
    department_name: 'General Medicine',
    user_name: 'Dr. Sunita Deshmukh',
    specialization: 'Internal Medicine & Preventive Care',
    qualification: 'MBBS, MD (Internal Medicine), MRCP',
    average_consultation_time: 10,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 12,
    room_number: 'Room 206',
    consultation_fee: 550,
    languages: ['English', 'Hindi', 'Marathi'],
    bio: 'Focuses on chronic lifestyle conditions, metabolic screening, infectious diseases, and adult immunization.',
    available_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    available_slots: ['09:30 AM', '10:30 AM', '11:00 AM', '12:00 PM', '02:30 PM', '03:30 PM', '04:30 PM'],
    rating: 4.8,
    patients_treated: '3,800+',
  },
  {
    id: 'doc-03',
    user_id: 'usr-doc-03',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-02',
    department_name: 'Cardiology',
    user_name: 'Dr. Priya Sharma',
    specialization: 'Clinical & Non-Invasive Cardiologist',
    qualification: 'MBBS, MD, DM (Cardiology) - AIIMS',
    average_consultation_time: 12,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 14,
    room_number: 'Room 101',
    consultation_fee: 900,
    languages: ['English', 'Hindi'],
    bio: 'Senior cardiologist managing chest pain evaluation, echocardiography, heart failure clinics, and preventive cardiac risk profiling.',
    available_days: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '03:00 PM', '04:00 PM'],
    rating: 4.9,
    patients_treated: '4,200+',
  },
  {
    id: 'doc-04',
    user_id: 'usr-doc-04',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-02',
    department_name: 'Cardiology',
    user_name: 'Dr. Vikram Malhotra',
    specialization: 'Interventional Cardiologist',
    qualification: 'MBBS, MD, DNB (Cardiology), FACC',
    average_consultation_time: 15,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 18,
    room_number: 'Room 103',
    consultation_fee: 1000,
    languages: ['English', 'Hindi', 'Punjabi'],
    bio: 'Specializes in coronary angiography, complex angioplasty follow-ups, arrhythmia management, and hypertensive emergencies.',
    available_days: ['Mon', 'Wed', 'Fri', 'Sat'],
    available_slots: ['10:00 AM', '11:00 AM', '11:30 AM', '02:00 PM', '03:00 PM', '05:00 PM'],
    rating: 4.9,
    patients_treated: '6,100+',
  },
  {
    id: 'doc-05',
    user_id: 'usr-doc-05',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-03',
    department_name: 'Orthopedics',
    user_name: 'Dr. Arjun Reddy',
    specialization: 'Orthopedic & Joint Replacement Surgeon',
    qualification: 'MBBS, MS (Ortho), M.Ch Orth (UK)',
    average_consultation_time: 12,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 16,
    room_number: 'Room 112',
    consultation_fee: 750,
    languages: ['English', 'Telugu', 'Hindi'],
    bio: 'Experienced in knee & hip replacement, ligament reconstruction, fracture trauma, and chronic joint rehabilitation.',
    available_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:30 AM', '10:30 AM', '11:30 AM', '02:30 PM', '03:30 PM', '04:30 PM'],
    rating: 4.8,
    patients_treated: '4,600+',
  },
  {
    id: 'doc-06',
    user_id: 'usr-doc-06',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-03',
    department_name: 'Orthopedics',
    user_name: 'Dr. Meera Namboodiri',
    specialization: 'Spine & Sports Injury Specialist',
    qualification: 'MBBS, MS, DNB (Orthopedics)',
    average_consultation_time: 15,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 11,
    room_number: 'Room 114',
    consultation_fee: 800,
    languages: ['English', 'Malayalam', 'Hindi'],
    bio: 'Treats slip disc, sciatica, cervical spondylosis, shoulder impingement, and athletic ligament injuries.',
    available_days: ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['10:00 AM', '10:30 AM', '12:00 PM', '03:00 PM', '04:00 PM', '05:30 PM'],
    rating: 4.9,
    patients_treated: '2,950+',
  },
  {
    id: 'doc-07',
    user_id: 'usr-doc-07',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-04',
    department_name: 'Dermatology',
    user_name: 'Dr. Sneha Rao',
    specialization: 'Clinical Dermatologist & Allergist',
    qualification: 'MBBS, MD (Dermatology)',
    average_consultation_time: 8,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 10,
    room_number: 'Room 301',
    consultation_fee: 600,
    languages: ['English', 'Hindi', 'Kannada'],
    bio: 'Provides evidence-based care for eczema, psoriasis, fungal infections, urticaria, and pediatric skin allergies.',
    available_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:00 AM', '09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:00 PM', '04:30 PM'],
    rating: 4.9,
    patients_treated: '3,500+',
  },
  {
    id: 'doc-08',
    user_id: 'usr-doc-08',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-04',
    department_name: 'Dermatology',
    user_name: 'Dr. Sameer Khan',
    specialization: 'Trichologist & Aesthetic Dermatologist',
    qualification: 'MBBS, MD (Skin), FAM',
    average_consultation_time: 10,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 9,
    room_number: 'Room 303',
    consultation_fee: 650,
    languages: ['English', 'Hindi', 'Urdu'],
    bio: 'Specializes in hair fall disorders, acne scar revision, pigmentation therapy, and clinical dermatopathology.',
    available_days: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['10:00 AM', '11:00 AM', '12:00 PM', '03:30 PM', '04:30 PM', '05:30 PM'],
    rating: 4.7,
    patients_treated: '2,400+',
  },
  {
    id: 'doc-09',
    user_id: 'usr-doc-09',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-05',
    department_name: 'Pediatrics',
    user_name: 'Dr. Kiran Kumar',
    specialization: 'Senior Pediatrician & Child Specialist',
    qualification: 'MBBS, MD (Pediatrics), FIAP',
    average_consultation_time: 10,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 13,
    room_number: 'Room 108',
    consultation_fee: 550,
    languages: ['English', 'Hindi', 'Tamil'],
    bio: 'Dedicated to newborn wellness, childhood infections, immunization schedules, and pediatric nutrition.',
    available_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:00 AM', '09:30 AM', '10:30 AM', '11:00 AM', '04:00 PM', '05:00 PM', '05:30 PM'],
    rating: 4.9,
    patients_treated: '4,800+',
  },
  {
    id: 'doc-10',
    user_id: 'usr-doc-10',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-05',
    department_name: 'Pediatrics',
    user_name: 'Dr. Shalini Prasad',
    specialization: 'Neonatologist & Pediatrician',
    qualification: 'MBBS, MD (Pediatrics), DM (Neonatology)',
    average_consultation_time: 12,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 11,
    room_number: 'Room 109',
    consultation_fee: 650,
    languages: ['English', 'Hindi', 'Bengali'],
    bio: 'Expert in infant developmental milestones, premature baby follow-ups, and childhood respiratory care.',
    available_days: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:30 AM', '10:00 AM', '11:30 AM', '02:00 PM', '03:00 PM', '04:00 PM'],
    rating: 4.8,
    patients_treated: '3,100+',
  },
  {
    id: 'doc-11',
    user_id: 'usr-doc-11',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-06',
    department_name: 'Neurology',
    user_name: 'Dr. Arvind Swaminathan',
    specialization: 'Senior Consultant Neurologist',
    qualification: 'MBBS, MD, DM (Neurology) - NIMHANS',
    average_consultation_time: 15,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 17,
    room_number: 'Room 401',
    consultation_fee: 950,
    languages: ['English', 'Tamil', 'Hindi'],
    bio: 'Treats chronic migraine, epilepsy, peripheral neuropathy, Parkinsonism, and acute stroke recovery.',
    available_days: ['Mon', 'Tue', 'Wed', 'Fri', 'Sat'],
    available_slots: ['09:30 AM', '10:30 AM', '11:30 AM', '02:30 PM', '03:30 PM', '04:30 PM'],
    rating: 4.9,
    patients_treated: '4,100+',
  },
  {
    id: 'doc-12',
    user_id: 'usr-doc-12',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-06',
    department_name: 'Neurology',
    user_name: 'Dr. Tanya Roy',
    specialization: 'Stroke & Headache Specialist',
    qualification: 'MBBS, MD (Medicine), DM (Neurology)',
    average_consultation_time: 15,
    available: false,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 10,
    room_number: 'Room 403',
    consultation_fee: 850,
    languages: ['English', 'Bengali', 'Hindi'],
    bio: 'Focuses on neuro-vascular disorders, vertigo evaluation, EEG interpretation, and memory clinics.',
    available_days: ['Mon', 'Wed', 'Thu', 'Sat'],
    available_slots: ['02:00 PM', '02:30 PM', '03:30 PM', '04:30 PM', '05:00 PM'],
    rating: 4.8,
    patients_treated: '2,250+',
  },
  {
    id: 'doc-13',
    user_id: 'usr-doc-13',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-07',
    department_name: 'Gastroenterology',
    user_name: 'Dr. Pradeep Mishra',
    specialization: 'Medical Gastroenterologist & Hepatologist',
    qualification: 'MBBS, MD, DM (Gastroenterology)',
    average_consultation_time: 10,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 14,
    room_number: 'Room 210',
    consultation_fee: 750,
    languages: ['English', 'Hindi'],
    bio: 'Manages acid reflux, gastritis, fatty liver disease, IBS, celiac disorder, and diagnostic endoscopy.',
    available_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '03:00 PM', '04:00 PM'],
    rating: 4.8,
    patients_treated: '3,900+',
  },
  {
    id: 'doc-14',
    user_id: 'usr-doc-14',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-07',
    department_name: 'Gastroenterology',
    user_name: 'Dr. Vandana Iyer',
    specialization: 'Digestive & Endoscopy Specialist',
    qualification: 'MBBS, MD, DNB (Gastroenterology)',
    average_consultation_time: 12,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 11,
    room_number: 'Room 212',
    consultation_fee: 700,
    languages: ['English', 'Tamil', 'Hindi'],
    bio: 'Specializes in inflammatory bowel disease, chronic constipation, biliary disorders, and nutritional GI rehab.',
    available_days: ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:30 AM', '10:30 AM', '11:30 AM', '02:30 PM', '04:00 PM', '05:00 PM'],
    rating: 4.9,
    patients_treated: '2,800+',
  },
  {
    id: 'doc-15',
    user_id: 'usr-doc-15',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-08',
    department_name: 'ENT',
    user_name: 'Dr. Madhavan Pillai',
    specialization: 'ENT Surgeon & Sinus Specialist',
    qualification: 'MBBS, MS (ENT), DLO',
    average_consultation_time: 8,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 16,
    room_number: 'Room 215',
    consultation_fee: 600,
    languages: ['English', 'Malayalam', 'Hindi'],
    bio: 'Treats chronic sinusitis, ear infections, tonsillitis, hearing loss, and endoscopic nasal conditions.',
    available_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:00 AM', '09:30 AM', '10:30 AM', '11:30 AM', '03:00 PM', '04:00 PM', '05:00 PM'],
    rating: 4.8,
    patients_treated: '4,300+',
  },
  {
    id: 'doc-16',
    user_id: 'usr-doc-16',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-08',
    department_name: 'ENT',
    user_name: 'Dr. Pooja Chawla',
    specialization: 'Vertigo, Throat & Voice ENT Specialist',
    qualification: 'MBBS, MS (ENT), Fellowship Sinus Surgery',
    average_consultation_time: 10,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 9,
    room_number: 'Room 216',
    consultation_fee: 550,
    languages: ['English', 'Hindi', 'Punjabi'],
    bio: 'Provides care for tinnitus, BPPV vertigo, vocal cord strain, allergic rhinitis, and pediatric ENT issues.',
    available_days: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:30 PM', '04:30 PM'],
    rating: 4.7,
    patients_treated: '2,100+',
  },
  {
    id: 'doc-17',
    user_id: 'usr-doc-17',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-09',
    department_name: 'Ophthalmology',
    user_name: 'Dr. Senthil Nathan',
    specialization: 'Ophthalmologist & Cataract Surgeon',
    qualification: 'MBBS, MS (Ophthalmology)',
    average_consultation_time: 10,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 15,
    room_number: 'Room 308',
    consultation_fee: 600,
    languages: ['English', 'Tamil', 'Hindi'],
    bio: 'Expert in micro-incision cataract surgery, computer vision syndrome, dry eyes, and refractive consultations.',
    available_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:00 AM', '10:00 AM', '10:30 AM', '11:30 AM', '02:30 PM', '03:30 PM', '04:30 PM'],
    rating: 4.9,
    patients_treated: '5,000+',
  },
  {
    id: 'doc-18',
    user_id: 'usr-doc-18',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-09',
    department_name: 'Ophthalmology',
    user_name: 'Dr. Divya Aggarwal',
    specialization: 'Retina & Glaucoma Specialist',
    qualification: 'MBBS, MD (Ophthalmology) - AIIMS',
    average_consultation_time: 12,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 11,
    room_number: 'Room 309',
    consultation_fee: 700,
    languages: ['English', 'Hindi'],
    bio: 'Specializes in diabetic retinopathy screening, glaucoma pressure management, and macular disorders.',
    available_days: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:30 AM', '11:00 AM', '12:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'],
    rating: 4.8,
    patients_treated: '2,700+',
  },
  {
    id: 'doc-19',
    user_id: 'usr-doc-19',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-10',
    department_name: 'Pulmonology',
    user_name: 'Dr. Raghunath Menon',
    specialization: 'Pulmonologist & Chest Physician',
    qualification: 'MBBS, MD (Pulmonary Medicine), DTCD',
    average_consultation_time: 10,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 14,
    room_number: 'Room 220',
    consultation_fee: 700,
    languages: ['English', 'Malayalam', 'Hindi'],
    bio: 'Treats bronchial asthma, COPD, chronic cough, post-viral lung recovery, and pulmonary function diagnostics.',
    available_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    available_slots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'],
    rating: 4.8,
    patients_treated: '3,600+',
  },
  {
    id: 'doc-20',
    user_id: 'usr-doc-20',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-10',
    department_name: 'Pulmonology',
    user_name: 'Dr. Kavita Joshi',
    specialization: 'Respiratory Allergy & Sleep Medicine',
    qualification: 'MBBS, MD (Respiratory Medicine), FCCP',
    average_consultation_time: 12,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 10,
    room_number: 'Room 221',
    consultation_fee: 700,
    languages: ['English', 'Hindi', 'Marathi'],
    bio: 'Focuses on allergic bronchitis, sleep apnea evaluation, spirometry, and smoking cessation counseling.',
    available_days: ['Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['10:00 AM', '10:30 AM', '11:30 AM', '03:00 PM', '04:30 PM', '05:30 PM'],
    rating: 4.9,
    patients_treated: '2,300+',
  },
  {
    id: 'doc-21',
    user_id: 'usr-doc-21',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-11',
    department_name: 'Gynecology',
    user_name: 'Dr. Malini Ramanathan',
    specialization: 'Senior Gynecologist & Obstetrician',
    qualification: 'MBBS, MD, DGO, FRCOG (UK)',
    average_consultation_time: 12,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 16,
    room_number: 'Room 118',
    consultation_fee: 750,
    languages: ['English', 'Tamil', 'Hindi'],
    bio: 'Provides comprehensive women wellness, antenatal care, PCOS management, and high-risk maternity consultations.',
    available_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:30 AM', '10:30 AM', '11:30 AM', '02:30 PM', '03:30 PM', '04:30 PM'],
    rating: 4.9,
    patients_treated: '4,900+',
  },
  {
    id: 'doc-22',
    user_id: 'usr-doc-22',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-12',
    department_name: 'Endocrinology',
    user_name: 'Dr. Naveen Chadha',
    specialization: 'Endocrinologist & Diabetologist',
    qualification: 'MBBS, MD, DM (Endocrinology)',
    average_consultation_time: 12,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 13,
    room_number: 'Room 225',
    consultation_fee: 750,
    languages: ['English', 'Hindi', 'Punjabi'],
    bio: 'Specializes in Type 1 & Type 2 diabetes, thyroid disorders, PCOS endocrine care, and osteoporosis.',
    available_days: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:00 AM', '10:00 AM', '11:00 AM', '02:00 PM', '03:30 PM', '04:30 PM'],
    rating: 4.8,
    patients_treated: '3,400+',
  },
  {
    id: 'doc-23',
    user_id: 'usr-doc-23',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-13',
    department_name: 'Psychiatry',
    user_name: 'Dr. Sanjay Kaushik',
    specialization: 'Consultant Psychiatrist & Behavioral Specialist',
    qualification: 'MBBS, MD (Psychiatry)',
    average_consultation_time: 20,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 12,
    room_number: 'Room 410',
    consultation_fee: 850,
    languages: ['English', 'Hindi'],
    bio: 'Offers confidential, compassionate treatment for anxiety, depression, insomnia, panic disorders, and stress burnout.',
    available_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    available_slots: ['10:00 AM', '11:00 AM', '12:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'],
    rating: 4.9,
    patients_treated: '2,600+',
  },
  {
    id: 'doc-24',
    user_id: 'usr-doc-24',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-14',
    department_name: 'Nephrology & Urology',
    user_name: 'Dr. Gurpreet Singh',
    specialization: 'Consultant Nephrologist',
    qualification: 'MBBS, MD, DM (Nephrology) - AIIMS',
    average_consultation_time: 12,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 14,
    room_number: 'Room 315',
    consultation_fee: 800,
    languages: ['English', 'Hindi', 'Punjabi'],
    bio: 'Manages chronic kidney disease, resistant hypertension, diabetic nephropathy, and preventive renal health.',
    available_days: ['Mon', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:30 AM', '10:30 AM', '11:30 AM', '02:30 PM', '04:00 PM'],
    rating: 4.8,
    patients_treated: '3,050+',
  },
  {
    id: 'doc-25',
    user_id: 'usr-doc-25',
    hospital_id: 'hosp-01',
    hospital_name: SINGLE_HOSPITAL.name,
    department_id: 'dept-15',
    department_name: 'Dental Care',
    user_name: 'Dr. Aakash Chopra',
    specialization: 'Orthodontist & Dental Implant Surgeon',
    qualification: 'BDS, MDS (Orthodontics)',
    average_consultation_time: 15,
    available: true,
    created_at: '2026-01-01T08:00:00.000Z',
    experience_years: 10,
    room_number: 'Room 120',
    consultation_fee: 500,
    languages: ['English', 'Hindi'],
    bio: 'Provides painless root canal evaluations, clear aligners, wisdom tooth consultations, and dental restorations.',
    available_days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: ['09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:00 PM', '04:30 PM', '05:30 PM'],
    rating: 4.9,
    patients_treated: '3,300+',
  },
];

export const DEFAULT_TIME_SLOTS = [
  '09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM',
  '11:00 AM', '11:30 AM', '12:00 PM',
  '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM',
  '04:00 PM', '04:30 PM', '05:00 PM', '05:30 PM',
];

/**
 * Enrich a doctor record (from backend or mock) with single-hospital info and rich profile fields.
 */
export function enrichDoctorInfo(doc: Doctor): Doctor {
  const mockMatch = MOCK_DOCTORS.find(
    (m) =>
      m.id === doc.id ||
      m.user_name?.toLowerCase() === doc.user_name?.toLowerCase()
  );

  return {
    ...mockMatch,
    ...doc,
    hospital_id: SINGLE_HOSPITAL.id,
    hospital_name: SINGLE_HOSPITAL.name,
    experience_years: doc.experience_years ?? mockMatch?.experience_years ?? 10,
    room_number: doc.room_number ?? mockMatch?.room_number ?? 'Room 204',
    consultation_fee: doc.consultation_fee ?? mockMatch?.consultation_fee ?? 600,
    languages: doc.languages ?? mockMatch?.languages ?? ['English', 'Hindi'],
    bio:
      doc.bio ??
      mockMatch?.bio ??
      `Senior ${doc.specialization} at ${SINGLE_HOSPITAL.name}, providing focused 1:1 OPD consultations.`,
    available_days: doc.available_days ?? mockMatch?.available_days ?? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    available_slots: doc.available_slots ?? mockMatch?.available_slots ?? DEFAULT_TIME_SLOTS.slice(0, 8),
    rating: doc.rating ?? mockMatch?.rating ?? 4.8,
    patients_treated: doc.patients_treated ?? mockMatch?.patients_treated ?? '2,000+',
  };
}

function getBrowserRegisteredDoctors(): Doctor[] {
  try {
    const raw = localStorage.getItem('sq_accounts_v1');
    if (!raw) return [];
    const accounts = JSON.parse(raw) as any[];
    return accounts
      .filter((a) => a?.role === 'DOCTOR')
      .map((a) =>
        enrichDoctorInfo(
          a.doctor || {
            id: a.id,
            user_id: a.id,
            hospital_id: SINGLE_HOSPITAL.id,
            department_id: 'dept-01',
            specialization: a.extraData?.specialization || 'General Physician',
            qualification: a.extraData?.qualification || 'MBBS',
            average_consultation_time: Number(a.extraData?.average_consultation_time) || 10,
            available: true,
            created_at: a.created_at || new Date().toISOString(),
            user_name: a.name,
            user_email: a.email,
            user_phone: a.phone,
            department_name: a.extraData?.department_name || 'General Medicine',
            hospital_name: SINGLE_HOSPITAL.name,
          }
        )
      );
  } catch {
    return [];
  }
}

/**
 * Merge live API doctors + locally registered doctors + single-hospital mock catalog
 * so newly registered doctors and 20+ specialists always appear.
 */
export function mergeDoctorsWithMock(apiDoctors: Doctor[]): Doctor[] {
  const browserDoctors = getBrowserRegisteredDoctors();
  const baseList = [...(apiDoctors || []).map(enrichDoctorInfo)];

  for (const bd of browserDoctors) {
    const exists = baseList.some(
      (d) =>
        d.id === bd.id ||
        d.user_id === bd.user_id ||
        d.user_name?.toLowerCase().trim() === bd.user_name?.toLowerCase().trim()
    );
    if (!exists) baseList.push(bd);
  }

  if (baseList.length === 0) {
    return MOCK_DOCTORS;
  }

  if (baseList.length >= 20) {
    return baseList;
  }

  const existingNames = new Set(
    baseList.map((d) => d.user_name?.toLowerCase().trim()).filter(Boolean)
  );
  const additionalMocks = MOCK_DOCTORS.filter(
    (m) => !existingNames.has(m.user_name?.toLowerCase().trim())
  );

  return [...baseList, ...additionalMocks];
}

export function mergeDepartmentsWithMock(apiDepartments: Department[]): Department[] {
  if (!apiDepartments || apiDepartments.length === 0) {
    return MOCK_DEPARTMENTS;
  }

  const normalized = apiDepartments.map((d) => ({
    ...d,
    hospital_id: SINGLE_HOSPITAL.id,
  }));

  if (normalized.length >= 10) {
    return normalized;
  }

  const existingNames = new Set(normalized.map((d) => d.name.toLowerCase().trim()));
  const additional = MOCK_DEPARTMENTS.filter(
    (m) => !existingNames.has(m.name.toLowerCase().trim())
  );
  return [...normalized, ...additional];
}

const LOCAL_APPTS_KEY = 'sq_local_appointments';

export function getLocalAppointments(): Appointment[] {
  try {
    const raw = localStorage.getItem(LOCAL_APPTS_KEY);
    return raw ? (JSON.parse(raw) as Appointment[]) : [];
  } catch {
    return [];
  }
}

export function createLocalAppointment(params: {
  doctor: Doctor;
  patientId: string;
  patientName?: string;
  appointmentDate: string;
  appointmentTime: string;
  isEmergency: boolean;
}): Appointment {
  const existing = getLocalAppointments();
  const nextSeq = existing.length + 1;
  const prefix = params.isEmergency ? 'E' : 'A';
  const tokenNumber = `${prefix}-${String(nextSeq).padStart(2, '0')}`;
  const now = new Date().toISOString();
  const apptId = `local-appt-${Date.now()}`;
  const room = params.doctor.room_number || 'Room 204';

  const appointment: Appointment = {
    id: apptId,
    patient_id: params.patientId,
    doctor_id: params.doctor.id,
    appointment_date: params.appointmentDate,
    appointment_time: params.appointmentTime,
    appointment_type: params.isEmergency ? 'EMERGENCY Fast-Track Triage' : 'General Consultation',
    status: params.isEmergency ? 'CALLED' : 'WAITING',
    created_at: now,
    patient_name: params.patientName || 'Demo Patient',
    doctor_name: params.doctor.user_name,
    specialization: params.doctor.specialization,
    department_name: params.doctor.department_name,
    hospital_name: SINGLE_HOSPITAL.name,
    token: {
      id: `local-tok-${Date.now()}`,
      appointment_id: apptId,
      token_number: tokenNumber,
      priority: params.isEmergency ? 'EMERGENCY' : 'NORMAL',
      status: params.isEmergency ? 'CALLED' : 'WAITING',
      estimated_wait: params.isEmergency ? 0 : Math.max(5, params.doctor.average_consultation_time),
      created_at: now,
      doctor_id: params.doctor.id,
      doctor_name: params.doctor.user_name,
      department_name: params.doctor.department_name,
      hospital_name: SINGLE_HOSPITAL.name,
      appointment_date: params.appointmentDate,
      appointment_time: params.appointmentTime,
      room_number: room,
    },
  };

  try {
    localStorage.setItem(LOCAL_APPTS_KEY, JSON.stringify([appointment, ...existing]));
  } catch {
    // ignore storage quota errors
  }

  return appointment;
}

export function cancelLocalAppointment(id: string): boolean {
  const existing = getLocalAppointments();
  const idx = existing.findIndex((a) => a.id === id);
  if (idx === -1) return false;
  existing[idx] = {
    ...existing[idx],
    status: 'CANCELLED',
    token: existing[idx].token ? { ...existing[idx].token!, status: 'CANCELLED' } : undefined,
  };
  try {
    localStorage.setItem(LOCAL_APPTS_KEY, JSON.stringify(existing));
  } catch {
    // ignore
  }
  return true;
}

export function getLocalAppointmentsForUser(userId?: string): Appointment[] {
  const all = getLocalAppointments();
  if (!userId) return all;
  return all.filter((a) => !a.patient_id || a.patient_id === userId);
}

export function mergeAppointmentsWithLocal(apiAppointments: Appointment[], userId?: string): Appointment[] {
  const local = getLocalAppointmentsForUser(userId);
  const apiIds = new Set((apiAppointments || []).map((a) => a.id));
  const localOnly = local.filter((a) => !apiIds.has(a.id));
  return [...localOnly, ...(apiAppointments || [])].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

/**
 * Builds or enriches a Doctor's QueueState by combining backend queue data
 * with any locally booked patient tokens for that doctor.
 */
export function buildDoctorQueueState(
  doctor: Doctor,
  apiQueue?: QueueState | null,
  userId?: string
): QueueState {
  const enrichedDoc = enrichDoctorInfo(doctor);
  const room = enrichedDoc.room_number || 'Room 204';
  const consultMin = enrichedDoc.average_consultation_time || 10;

  const localDoctorTokens: Token[] = getLocalAppointmentsForUser(userId)
    .filter(
      (a) =>
        a.doctor_id === enrichedDoc.id &&
        a.token &&
        a.status !== 'CANCELLED' &&
        a.status !== 'NO_SHOW' &&
        a.token.status !== 'CANCELLED' &&
        a.token.status !== 'NO_SHOW'
    )
    .map((a) => ({
      ...a.token!,
      patient_name: a.patient_name || a.token!.patient_name || 'Patient',
      doctor_id: enrichedDoc.id,
      doctor_name: enrichedDoc.user_name,
      department_name: enrichedDoc.department_name,
      hospital_name: SINGLE_HOSPITAL.name,
      room_number: room,
    }));

  const apiTokens = apiQueue?.tokens || [];
  const apiTokenIds = new Set(apiTokens.map((t) => t.id));
  const combinedTokens: Token[] = [
    ...apiTokens,
    ...localDoctorTokens.filter((lt) => !apiTokenIds.has(lt.id)),
  ];

  // If no tokens exist from API or local bookings yet, provide a live OPD baseline so queue tracking is never blank
  if (combinedTokens.length === 0) {
    const now = Date.now();
    const baselineTokens: Token[] = [
      {
        id: `sim-${enrichedDoc.id}-1`,
        appointment_id: `sim-appt-${enrichedDoc.id}-1`,
        token_number: 'Q-101',
        priority: 'NORMAL',
        status: 'IN_CONSULTATION',
        estimated_wait: 0,
        created_at: new Date(now - 20 * 60000).toISOString(),
        patient_name: 'OPD Patient #1',
        doctor_id: enrichedDoc.id,
        doctor_name: enrichedDoc.user_name,
        department_name: enrichedDoc.department_name,
        hospital_name: SINGLE_HOSPITAL.name,
        room_number: room,
      },
      {
        id: `sim-${enrichedDoc.id}-2`,
        appointment_id: `sim-appt-${enrichedDoc.id}-2`,
        token_number: 'Q-102',
        priority: 'NORMAL',
        status: 'WAITING',
        estimated_wait: consultMin,
        created_at: new Date(now - 10 * 60000).toISOString(),
        patient_name: 'OPD Patient #2',
        doctor_id: enrichedDoc.id,
        doctor_name: enrichedDoc.user_name,
        department_name: enrichedDoc.department_name,
        hospital_name: SINGLE_HOSPITAL.name,
        room_number: room,
      },
    ];
    return {
      doctor: enrichedDoc,
      currentToken: baselineTokens[0],
      waitingCount: 1,
      completedCount: 4,
      noShowCount: 0,
      totalToday: 6,
      averageWaitTime: consultMin,
      tokens: baselineTokens,
    };
  }

  // Ensure an active in-consultation context exists if all local tokens are WAITING
  const hasCurrent = combinedTokens.some(
    (t) => t.status === 'CALLED' || t.status === 'IN_CONSULTATION'
  );
  if (!hasCurrent) {
    combinedTokens.unshift({
      id: `sim-${enrichedDoc.id}-active`,
      appointment_id: `sim-appt-${enrichedDoc.id}-active`,
      token_number: 'Q-101',
      priority: 'NORMAL',
      status: 'IN_CONSULTATION',
      estimated_wait: 0,
      created_at: new Date(Date.now() - 15 * 60000).toISOString(),
      patient_name: 'Current Consultation',
      doctor_id: enrichedDoc.id,
      doctor_name: enrichedDoc.user_name,
      department_name: enrichedDoc.department_name,
      hospital_name: SINGLE_HOSPITAL.name,
      room_number: room,
    });
  }

  // Recalculate dynamic wait times for waiting tokens
  const priorityOrder: Record<string, number> = { EMERGENCY: 0, PRIORITY: 1, NORMAL: 2 };
  const activeServing = combinedTokens.find(
    (t) => t.status === 'CALLED' || t.status === 'IN_CONSULTATION'
  ) || null;
  const waitingSorted = combinedTokens
    .filter((t) => t.status === 'WAITING')
    .sort((a, b) => {
      const pDiff = (priorityOrder[a.priority] ?? 2) - (priorityOrder[b.priority] ?? 2);
      if (pDiff !== 0) return pDiff;
      return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
    })
    .map((t, index) => ({
      ...t,
      estimated_wait: (index + (activeServing ? 1 : 0)) * consultMin,
    }));

  const completed = combinedTokens.filter((t) => t.status === 'COMPLETED');
  const orderedTokens: Token[] = [
    ...(activeServing ? [activeServing] : []),
    ...waitingSorted,
    ...completed,
  ];

  return {
    doctor: enrichedDoc,
    currentToken: activeServing,
    waitingCount: waitingSorted.length,
    completedCount: apiQueue?.completedCount ?? completed.length + 3,
    noShowCount: apiQueue?.noShowCount ?? 0,
    totalToday: orderedTokens.length + (apiQueue?.completedCount ?? 3),
    averageWaitTime: apiQueue?.averageWaitTime ?? consultMin,
    tokens: orderedTokens,
  };
}
