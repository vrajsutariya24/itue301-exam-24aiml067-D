import { useAuth } from '../context/AuthContext';

function DoctorPanel() {
  const { user } = useAuth();

  return (
    <section>
      <div className="page-header">
        <h1 className="page-title">Doctor Dashboard</h1>
        <p className="page-subtitle">
          Welcome, {user?.name || user?.email || 'Doctor'}.
        </p>
      </div>

      <div className="card">
        <h2 style={{ marginTop: 0, fontSize: '1.15rem' }}>Doctor Appointments</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: 0 }}>
          Placeholder for doctor appointments queue. Live consultation management and status
          transitions will be implemented in later tasks.
        </p>
      </div>
    </section>
  );
}

export default DoctorPanel;
