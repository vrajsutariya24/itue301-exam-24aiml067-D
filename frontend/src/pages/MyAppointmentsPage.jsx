import { useState } from 'react';
import AppointmentCard from '../components/AppointmentCard';

const INITIAL_SAMPLE_APPOINTMENTS = [
  {
    appointmentNo: 'APT-1001',
    doctorName: 'Dr. Ananya Sharma',
    date: '2026-12-10',
    timeSlot: '09:30',
    visitType: 'video',
    status: 'booked',
    fee: 400,
  },
  {
    appointmentNo: 'APT-1002',
    doctorName: 'Dr. Vikram Mehta',
    date: '2026-12-11',
    timeSlot: '10:30',
    visitType: 'in-person',
    status: 'checked-in',
    fee: 800,
  },
  {
    appointmentNo: 'APT-1003',
    doctorName: 'Dr. Priya Nair',
    date: '2026-12-12',
    timeSlot: '11:00',
    visitType: 'video',
    status: 'in-consultation',
    fee: 480,
  },
  {
    appointmentNo: 'APT-1004',
    doctorName: 'Dr. Ananya Sharma',
    date: '2026-12-05',
    timeSlot: '12:00',
    visitType: 'in-person',
    status: 'completed',
    fee: 500,
  },
  {
    appointmentNo: 'APT-1005',
    doctorName: 'Dr. Vikram Mehta',
    date: '2026-12-03',
    timeSlot: '09:00',
    visitType: 'in-person',
    status: 'cancelled',
    fee: 800,
  },
];

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState(INITIAL_SAMPLE_APPOINTMENTS);

  const handleCancel = (appointmentNo) => {
    setAppointments((prev) =>
      prev.map((appointment) =>
        appointment.appointmentNo === appointmentNo
          ? { ...appointment, status: 'cancelled' }
          : appointment
      )
    );
  };

  return (
    <section>
      <div className="page-header">
        <h1 className="page-title">My Appointments</h1>
        <p className="page-subtitle">
          View your scheduled clinic and video consultations.
        </p>
      </div>

      <div className="alert alert-info" role="note">
        Showing sample appointment data for Task 1 UI demonstration. Cancelling updates the
        appointment status locally.
      </div>

      <div className="appointments-grid">
        {appointments.map((appointment) => (
          <AppointmentCard
            key={appointment.appointmentNo}
            appointmentNo={appointment.appointmentNo}
            doctorName={appointment.doctorName}
            date={appointment.date}
            timeSlot={appointment.timeSlot}
            visitType={appointment.visitType}
            status={appointment.status}
            fee={appointment.fee}
            onCancel={handleCancel}
          />
        ))}
      </div>
    </section>
  );
}

export default MyAppointmentsPage;
