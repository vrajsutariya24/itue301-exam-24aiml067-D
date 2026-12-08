import { useEffect, useState } from 'react';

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

const SAMPLE_DOCTORS_FOR_PREVIEW = [
  { _id: 'doc-1', name: 'Dr. Ananya Sharma', specialization: 'General Physician', consultationFee: 500 },
  { _id: 'doc-2', name: 'Dr. Vikram Mehta', specialization: 'Cardiologist', consultationFee: 800 },
  { _id: 'doc-3', name: 'Dr. Priya Nair', specialization: 'Dermatologist', consultationFee: 600 },
];

function BookAppointmentPage() {
  const [doctor, setDoctor] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState('');
  const [visitType, setVisitType] = useState('in-person');

  const [doctors, setDoctors] = useState([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [fetchError, setFetchError] = useState('');
  const [usingSampleDoctors, setUsingSampleDoctors] = useState(false);

  const [formError, setFormError] = useState('');
  const [submitMessage, setSubmitMessage] = useState('');

  useEffect(() => {
    let isMounted = true;

    async function fetchDoctors() {
      setLoadingDoctors(true);
      setFetchError('');
      try {
        const response = await fetch('/api/v1/doctors');
        if (!response.ok) {
          throw new Error(`Server responded with status ${response.status}`);
        }
        const data = await response.json();
        const doctorList = Array.isArray(data) ? data : data.doctors || [];
        if (isMounted) {
          setDoctors(doctorList);
          setUsingSampleDoctors(false);
        }
      } catch (error) {
        if (isMounted) {
          setFetchError(
            `Unable to load doctors from GET /api/v1/doctors (${error.message}). The backend server may not be running yet.`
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

  const handleLoadSampleDoctors = () => {
    setDoctors(SAMPLE_DOCTORS_FOR_PREVIEW);
    setUsingSampleDoctors(true);
    setFormError('');
  };

  // Derive payable fee directly during rendering (not stored in useState)
  const selectedDoctor = doctors.find((item) => (item._id || item.id) === doctor);
  const payableFee = !selectedDoctor
    ? 0
    : visitType === 'video'
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee;

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');
    setSubmitMessage('');

    if (!doctor || !date || !timeSlot || !visitType) {
      setFormError('Please select a doctor, date, time slot, and visit type.');
      return;
    }

    setSubmitMessage(
      `Booking validated for ${selectedDoctor?.name || 'selected doctor'} on ${date} at ${timeSlot} (${visitType}, Payable fee: ₹${payableFee}). Booking API submission will be connected in a later task.`
    );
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
            Loading doctors from /api/v1/doctors...
          </div>
        )}

        {fetchError && (
          <div className="alert alert-error" role="alert">
            <div>{fetchError}</div>
            {!usingSampleDoctors && (
              <div style={{ marginTop: '0.65rem' }}>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={handleLoadSampleDoctors}
                >
                  Load Sample Doctors (Task 1 UI Preview)
                </button>
              </div>
            )}
          </div>
        )}

        {usingSampleDoctors && (
          <div className="alert alert-warning" role="note">
            Showing temporary sample doctors for Task 1 UI testing because the backend is
            unavailable.
          </div>
        )}

        {formError && (
          <div className="alert alert-error" role="alert">
            {formError}
          </div>
        )}

        {submitMessage && (
          <div className="alert alert-success" role="status">
            {submitMessage}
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
              disabled={loadingDoctors || doctors.length === 0}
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

          <button type="submit" className="btn btn-primary btn-full">
            Book Appointment
          </button>
        </form>
      </div>
    </section>
  );
}

export default BookAppointmentPage;
