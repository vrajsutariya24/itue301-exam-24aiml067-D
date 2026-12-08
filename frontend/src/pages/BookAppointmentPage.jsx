import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL;

const ALLOWED_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
];

function BookAppointmentPage() {
  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [bookedAppointmentNo, setBookedAppointmentNo] = useState('');

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let isMounted = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setFetchError('');
      try {
        const response = await fetch(`${API_URL}/api/v1/doctors`);
        if (!response.ok) {
          throw new Error(`Server responded with status ${response.status}`);
        }
        const data = await response.json();
        const doctorList = Array.isArray(data) ? data : data.doctors || data.data || [];
        if (isMounted) {
          setDoctors(doctorList);
        }
      } catch (error) {
        if (isMounted) {
          setFetchError(
            `Unable to load doctors from ${API_URL}/api/v1/doctors (${error.message}). Please ensure the backend server is running.`
          );
          setDoctors([]);
        }
      } finally {
        if (isMounted) {
          setLoadingDoctors(false);
        }
      }
    }

    fetchDoctors();

    return () => {
      isMounted = false;
    };
  }, []);

  // Derive payable fee directly during rendering (not stored in useState)
  const selectedDoctor = doctors.find((item) => (item._id || item.id) === doctor);
  const payableFee = !selectedDoctor
    ? 0
    : visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError('');
    setBookedAppointmentNo('');

    if (!doctor || !date || !timeSlot || !visitType) {
      setFormError('Please select a doctor, date, time slot, and visit type.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_URL}/api/v1/appointments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          doctorId: doctor,
          date,
          timeSlot,
          visitType,
        }),
      });

      if (response.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || 'Unable to book appointment. Please try again.');
      }

      const created = data.appointment || data.data || data;
      const appointmentNo = created.appointmentNo || data.appointmentNo;

      if (!appointmentNo) {
        throw new Error('Booking succeeded, but server did not return an appointment number.');
      }

      setBookedAppointmentNo(appointmentNo);
    } catch (err) {
      setFormError(err.message || 'Unable to book appointment. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <div className="page-header">
        <h1 className="page-title">Book an Appointment</h1>
        <p className="page-subtitle">
          Select your preferred doctor, date, time slot, and visit type.
        </p>
      </div>

      <div className="card">
        {loadingDoctors && (
          <div className="alert alert-info" role="status">
            Loading doctors...
          </div>
        )}

        {fetchError && (
          <div className="alert alert-error" role="alert">
            {fetchError}
          </div>
        )}

        {formError && (
          <div className="alert alert-error" role="alert">
            {formError}
          </div>
        )}

        {bookedAppointmentNo && (
          <div className="alert alert-success" role="status">
            Appointment booked successfully! Your appointment number is{' '}
            <strong>{bookedAppointmentNo}</strong>.
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="doctor" className="form-label">
              Doctor
            </label>
            <select
              id="doctor"
              className="form-control"
              value={doctor}
              onChange={(e) => setDoctor(e.target.value)}
              disabled={loadingDoctors || doctors.length === 0 || submitting}
            >
              <option value="">-- Select a doctor --</option>
              {doctors.map((item) => {
                const id = item._id || item.id;
                return (
                  <option key={id} value={id}>
                    {item.name} ({item.specialization}) - ₹{item.consultationFee}
                  </option>
                );
              })}
            </select>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="date" className="form-label">
                Appointment Date
              </label>
              <input
                id="date"
                type="date"
                className="form-control"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="timeSlot" className="form-label">
                Time Slot
              </label>
              <select
                id="timeSlot"
                className="form-control"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                disabled={submitting}
              >
                <option value="">-- Select a time slot --</option>
                {ALLOWED_TIME_SLOTS.map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <span className="form-label">Visit Type</span>
            <div className="radio-group">
              <label className={`radio-option ${visitType === 'in-person' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="visitType"
                  value="in-person"
                  checked={visitType === 'in-person'}
                  onChange={(e) => setVisitType(e.target.value)}
                  disabled={submitting}
                />
                <span>In-Person</span>
              </label>

              <label className={`radio-option ${visitType === 'video' ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="visitType"
                  value="video"
                  checked={visitType === 'video'}
                  onChange={(e) => setVisitType(e.target.value)}
                  disabled={submitting}
                />
                <span>Video (20% off)</span>
              </label>
            </div>
          </div>

          <div className="fee-summary" aria-live="polite">
            <div>
              <span className="fee-summary-label">Payable fee:</span>
              <span className="fee-summary-note">
                {visitType === 'video'
                  ? 'Video consultation includes 20% discount'
                  : 'Standard in-person consultation fee'}
              </span>
            </div>
            <span className="fee-summary-amount">₹{payableFee}</span>
          </div>

          <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
            {submitting ? 'Booking Appointment...' : 'Book Appointment'}
          </button>
        </form>
      </div>
    </section>
  );
}

export default BookAppointmentPage;
