import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Please enter both email and password.');
      return;
    }

    const detectedRole = email.toLowerCase().includes('doctor') ? 'doctor' : 'patient';
    const mockUser = {
      name: detectedRole === 'doctor' ? 'Dr. Meera Nair' : 'Rohan Patel',
      email: email.trim(),
      role: detectedRole,
    };
    const mockToken = `mock-task1-token-${detectedRole}`;

    login(mockUser, mockToken);
    navigate(detectedRole === 'doctor' ? '/doctor' : '/book');
  };

  const handleQuickMockLogin = (selectedRole) => {
    setError('');
    const mockUser =
      selectedRole === 'doctor'
        ? { name: 'Dr. Meera Nair', email: 'doctor@medislot.local', role: 'doctor' }
        : { name: 'Rohan Patel', email: 'patient@medislot.local', role: 'patient' };
    const mockToken = `mock-task1-token-${selectedRole}`;

    login(mockUser, mockToken);
    navigate(selectedRole === 'doctor' ? '/doctor' : '/book');
  };

  return (
    <section className="auth-container">
      <div className="card">
        <div className="auth-header">
          <h1>Sign in to MediSlot</h1>
          <p>Clinic Appointment Booking System</p>
        </div>

        <div className="alert alert-warning" role="note">
          <strong>Temporary Task 1 Mock Mode:</strong> Backend authentication is not connected yet.
          This form simulates login locally for navigation testing and is not secure production
          authentication.
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label htmlFor="email" className="form-label">
              Email
            </label>
            <input
              id="email"
              type="email"
              className="form-control"
              placeholder="e.g. patient@medislot.local or doctor@medislot.local"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">
              Password
            </label>
            <input
              id="password"
              type="password"
              className="form-control"
              placeholder="Enter any password for Task 1 mock login"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-full">
            Login
          </button>
        </form>

        <div className="mock-divider">
          <p className="mock-title">Quick Mock Login (Task 1 Testing)</p>
          <div className="mock-buttons">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => handleQuickMockLogin('patient')}
            >
              Mock Patient Login
            </button>
            <button
              type="button"
              className="btn btn-teal"
              onClick={() => handleQuickMockLogin('doctor')}
            >
              Mock Doctor Login
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LoginPage;
