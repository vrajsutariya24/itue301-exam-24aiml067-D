import mongoose from 'mongoose';
import { ALLOWED_TIME_SLOTS } from '../models/Appointment.js';

export function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body;

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid doctorId. Please select a valid doctor.',
    });
  }

  if (!date) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date is required.',
    });
  }

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) {
    return res.status(400).json({
      success: false,
      message: 'Invalid appointment date format.',
    });
  }

  // Compare date-only in UTC so today's date is allowed and past dates are rejected
  const appointmentDay = new Date(parsedDate.toISOString().slice(0, 10));
  const todayDay = new Date(new Date().toISOString().slice(0, 10));

  if (appointmentDay < todayDay) {
    return res.status(400).json({
      success: false,
      message: 'Appointment date cannot be in the past.',
    });
  }

  if (!timeSlot || !ALLOWED_TIME_SLOTS.includes(timeSlot)) {
    return res.status(400).json({
      success: false,
      message: `Invalid timeSlot. Allowed slots are: ${ALLOWED_TIME_SLOTS.join(', ')}.`,
    });
  }

  if (!visitType || !['in-person', 'video'].includes(visitType)) {
    return res.status(400).json({
      success: false,
      message: "Invalid visitType. Allowed values are 'in-person' or 'video'.",
    });
  }

  return next();
}
