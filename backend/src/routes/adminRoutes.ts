import { Router } from 'express';
import {
  getAdminDashboard,
  getAdminStatistics,
  createPatientByAdmin,
  updatePatientByAdmin,
  deletePatientByAdmin,
  updateDoctorByAdmin,
  deleteDoctorByAdmin,
} from '../controllers/adminController.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';

const router = Router();

router.get('/dashboard', authenticateToken, authorizeRoles('ADMIN'), getAdminDashboard);
router.get('/statistics', authenticateToken, authorizeRoles('ADMIN'), getAdminStatistics);

// Admin-managed Patients & Doctors CRUD
router.post('/patients', authenticateToken, authorizeRoles('ADMIN'), createPatientByAdmin);
router.put('/patients/:id', authenticateToken, authorizeRoles('ADMIN'), updatePatientByAdmin);
router.delete('/patients/:id', authenticateToken, authorizeRoles('ADMIN'), deletePatientByAdmin);

router.put('/doctors/:id', authenticateToken, authorizeRoles('ADMIN'), updateDoctorByAdmin);
router.delete('/doctors/:id', authenticateToken, authorizeRoles('ADMIN'), deleteDoctorByAdmin);

export default router;
