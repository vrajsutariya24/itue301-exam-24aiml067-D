import express from 'express';
import { getDoctors, toggleDoctorAvailability } from '../controllers/doctorController.js';
import { authGuard } from '../middleware/authGuard.js';
import { authorize } from '../middleware/authorize.js';

const router = express.Router();

router.get('/', getDoctors);
router.patch('/:id', authGuard, authorize('doctor'), toggleDoctorAvailability);

export default router;
