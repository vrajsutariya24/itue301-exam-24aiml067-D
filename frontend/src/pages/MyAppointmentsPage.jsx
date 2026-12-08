import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AppointmentCard from '../components/AppointmentCard';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

const STATUS_OPTIONS = [
  'All',
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
];

const VISIT_TYPE_OPTIONS = ['All', 'in-person', 'video'];

function MyAppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [status, setStatus] = useState('All');
  const [type, setType] = useState('All');
  const [cancelError, setCancelError] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    async function fetchAppointments() {
      setLoading(true);
      setError('');

      try {
        const response = await fetch(`${API_URL}/api/v1/appointments/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to load appointments');
        }

        const data = await response.json();
        const list = Array.isArray(data) ? data : data.appointments || data.data || [];

        if (isMounted) {
          setAppointments(list);
        }
      } catch {
        if (isMounted) {
          setError('Unable to load your appointments. Please try again.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchAppointments();

    return () => {
      isMounted = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (appointmentNo) => {
    setCancelError('');
    const target = appointments.find((a) => a.appointmentNo === appointmentNo);

    if (!target || !target._id) {
      setCancelError('Unable to cancel appointment: missing appointment ID.');
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/v1/appointments/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'Unable to cancel appointment. Please try again.');
      }

      const updatedAppointment = data.appointment || data.data || data;

      setAppointments((prev) =>
        prev.map((item) =>
          item._id === target._id ? { ...item, ...updatedAppointment } : item
        )
      );
    } catch (err) {
      setCancelError(err.message || 'Unable to cancel appointment. Please try again.');
    }
  };

  const filteredAppointments = appointments.filter(
    (a) =>
      (status === 'All' || a.status === status) &&
      (type === 'All' || a.visitType === type)
  );

  return (
    <section>
      <div className="page-header">
        <h1 className="page-title">My Appointments</h1>
        <p className="page-subtitle">
          View and manage your scheduled clinic and video consultations.
        </p>
      </div>

      <div className="card filters-card">
        <div className="filters-bar">
          <div className="filter-group">
            <label htmlFor="statusFilter" className="form-label">
              Status
            </label>
            <select
              id="statusFilter"
              className="form-control"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="typeFilter" className="form-label">
              Visit Type
            </label>
            <select
              id="typeFilter"
              className="form-control"
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              {VISIT_TYPE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {cancelError && (
        <div className="alert alert-error" role="alert">
          {cancelError}
        </div>
      )}

      {loading && (
        <div className="loading-box" role="status">
          Loading your appointments...
        </div>
      )}

      {!loading && error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {!loading && !error && appointments.length === 0 && (
        <div className="loading-box">
          You have no appointments yet. Book an appointment to get started.
        </div>
      )}

      {!loading && !error && appointments.length > 0 && filteredAppointments.length === 0 && (
        <div className="loading-box">
          No appointments match the selected filters. Try changing Status or Visit Type.
        </div>
      )}

      {!loading && !error && filteredAppointments.length > 0 && (
        <div className="appointments-grid">
          {filteredAppointments.map((appointment) => (
            <AppointmentCard
              key={appointment._id || appointment.appointmentNo}
              appointmentNo={appointment.appointmentNo}
              doctorName={
                appointment.doctorId?.name ||
                appointment.doctor?.name ||
                appointment.doctorName ||
                'Doctor'
              }
              date={appointment.date}
              timeSlot={appointment.timeSlot}
              visitType={appointment.visitType}
              status={appointment.status}
              fee={appointment.fee}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default MyAppointmentsPage;
