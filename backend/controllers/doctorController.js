import mongoose from 'mongoose';
import Doctor from '../models/Doctor.js';

export async function getDoctors(req, res, next) {
  try {
    // Structured cleanly for future Task 5 cache integration
    const doctors = await Doctor.find()
      .select('name specialization consultationFee isAvailable')
      .sort({ name: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      doctors,
    });
  } catch (error) {
    return next(error);
  }
}

export async function toggleDoctorAvailability(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid doctor ID.',
      });
    }

    const doctor = await Doctor.findById(id);
    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.',
      });
    }

    doctor.isAvailable = !doctor.isAvailable;
    await doctor.save();

    return res.status(200).json({
      success: true,
      doctor: {
        _id: doctor._id,
        name: doctor.name,
        specialization: doctor.specialization,
        consultationFee: doctor.consultationFee,
        isAvailable: doctor.isAvailable,
      },
    });
  } catch (error) {
    return next(error);
  }
}
