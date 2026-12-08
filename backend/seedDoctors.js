import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Doctor from './models/Doctor.js';

dotenv.config();

const SAMPLE_DOCTORS = [
  {
    name: 'Dr. Ananya Sharma',
    specialization: 'General Physician',
    consultationFee: 500,
    isAvailable: true,
  },
  {
    name: 'Dr. Vikram Mehta',
    specialization: 'Cardiologist',
    consultationFee: 800,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatologist',
    consultationFee: 600,
    isAvailable: true,
  },
  {
    name: 'Dr. Rajesh Kulkarni',
    specialization: 'Orthopedic',
    consultationFee: 700,
    isAvailable: true,
  },
  {
    name: 'Dr. Meera Nair',
    specialization: 'Pediatrician',
    consultationFee: 550,
    isAvailable: true,
  },
  {
    name: 'Dr. Arjun Desai',
    specialization: 'ENT Specialist',
    consultationFee: 650,
    isAvailable: false,
  },
];

async function seedDoctors() {
  try {
    await connectDB();

    let insertedCount = 0;
    let skippedCount = 0;

    for (const doctorData of SAMPLE_DOCTORS) {
      const existing = await Doctor.findOne({
        name: doctorData.name,
        specialization: doctorData.specialization,
      });

      if (existing) {
        skippedCount += 1;
      } else {
        await Doctor.create(doctorData);
        insertedCount += 1;
      }
    }

    console.log(
      `Doctor seed complete: ${insertedCount} inserted, ${skippedCount} already existed.`
    );
  } catch (error) {
    console.error('Failed to seed doctors:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedDoctors();
