import { useAuth } from '../context/AuthContext';

function DoctorPanel() {
  const { user } = useAuth();

  return (
    <section>
      <div className="page-header">
        <h1 className="page-title">Doctor Panel</h1>
        <p className="page-subtitle">
          Welcome, {user?.name || user?.email || 'Doctor'}.
        </p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Appointment Status Updates</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 0 }}>
          Placeholder for appointment status updates. Doctors will manage check-ins,
          consultations, and completions here once backend doctor endpoints are connected.
        </p>
      </div>
    </section>
  );
}

export default DoctorPanel;
