import mongoose from 'mongoose';
import {
  APPOINTMENT_BOOKED_EVENT,
  appointmentEvents,
} from '../events/appointmentEvents.js';
import Appointment from '../models/Appointment.js';
import Doctor from '../models/Doctor.js';
import User from '../models/User.js';
import { generateAppointmentNo } from '../utils/generateAppointmentNo.js';

const ALLOWED_NEXT_STATUS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed',
};

function formatAppointmentResponse(appointmentDoc) {
  const obj = appointmentDoc.toObject ? appointmentDoc.toObject() : appointmentDoc;
  return {
    _id: obj._id,
    appointmentNo: obj.appointmentNo,
    patientId: obj.patientId,
    doctorId: obj.doctorId,
    doctorName: obj.doctorId?.name || 'Doctor',
    date: obj.date,
    timeSlot: obj.timeSlot,
    visitType: obj.visitType,
    fee: obj.fee,
    status: obj.status,
  };
}

export async function bookAppointment(req, res, next) {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    const doctor = await Doctor.findById(doctorId);
    if (!doctor || !doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: !doctor
          ? 'Selected doctor was not found.'
          : 'Selected doctor is currently unavailable for appointments.',
      });
    }

    // Always calculate fee on the backend; never trust client-submitted fees
    const resolvedVisitType = visitType || 'in-person';
    const fee =
      resolvedVisitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    // Normalize to midnight UTC so the compound index matches calendar dates reliably
    const normalizedDate = new Date(new Date(date).toISOString().slice(0, 10));

    const existingAppointment = await Appointment.findOne({
      doctorId,
      date: normalizedDate,
      timeSlot,
      status: { $ne: 'cancelled' },
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked for the selected doctor and date.',
      });
    }

    const appointment = await Appointment.create({
      appointmentNo: generateAppointmentNo(),
      patientId: req.user.id,
      doctorId: doctor._id,
      date: normalizedDate,
      timeSlot,
      visitType: resolvedVisitType,
      fee,
      status: 'booked',
    });

    await appointment.populate('doctorId', 'name specialization');

    // Emit asynchronous reminder event after appointment is saved (non-blocking)
    appointmentEvents.emit(APPOINTMENT_BOOKED_EVENT, {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date: appointment.date,
      timeSlot: appointment.timeSlot,
    });

    return res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      appointment: formatAppointmentResponse(appointment),
    });
  } catch (error) {
    return next(error);
  }
}

export async function getMyAppointments(req, res, next) {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .populate('doctorId', 'name specialization')
      .sort({ date: -1 });

    return res.status(200).json({
      success: true,
      appointments: appointments.map(formatAppointmentResponse),
    });
  } catch (error) {
    return next(error);
  }
}

export async function cancelAppointment(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID.',
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel another patient’s appointment.',
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: `Cannot cancel an appointment with status '${appointment.status}'.`,
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization consultationFee');

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      appointment: formatAppointmentResponse(appointment),
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateAppointmentStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status: nextStatus } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid appointment ID.',
      });
    }

    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.',
      });
    }

    // Match the logged-in doctor User account to their Doctor profile by name
    const doctorUser = await User.findById(req.user.id);
    const doctorProfile = doctorUser
      ? await Doctor.findOne({ name: doctorUser.name })
      : null;

    if (!doctorProfile || appointment.doctorId.toString() !== doctorProfile._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "You are not authorized to update another doctor's appointment.",
      });
    }

    const expectedNextStatus = ALLOWED_NEXT_STATUS[appointment.status];
    if (!nextStatus || expectedNextStatus !== nextStatus) {
      return res.status(400).json({
        success: false,
        message: expectedNextStatus
          ? `Invalid status transition from '${appointment.status}'. Expected '${expectedNextStatus}'.`
          : `No further status transitions allowed from '${appointment.status}'.`,
      });
    }

    appointment.status = nextStatus;
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization consultationFee');

    return res.status(200).json({
      success: true,
      message: 'Appointment status updated.',
      appointment: formatAppointmentResponse(appointment),
    });
  } catch (error) {
    return next(error);
  }
}
