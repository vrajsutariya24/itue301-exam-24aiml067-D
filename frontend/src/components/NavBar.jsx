import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function NavBar() {
  const { user, token, role, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => (location.pathname === path ? 'nav-link active' : 'nav-link');

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/book' : '/'} className="navbar-brand">
          <span className="brand-icon">+</span>
          <span>MediSlot</span>
        </Link>

        <nav className="navbar-links" aria-label="Primary navigation">
          {!token && (
            <Link to="/" className={isActive('/')}>
              Login
            </Link>
          )}

          {token && (
            <>
              <Link to="/book" className={isActive('/book')}>
                Book Appointment
              </Link>
              <Link to="/my-appointments" className={isActive('/my-appointments')}>
                My Appointments
              </Link>
              {role === 'doctor' && (
                <Link to="/doctor" className={isActive('/doctor')}>
                  Doctor Panel
                </Link>
              )}
            </>
          )}
        </nav>

        {token && (
          <div className="navbar-user">
            <span className="user-badge">
              {user?.name || user?.email} ({role})
            </span>
            <button type="button" className="btn btn-outline btn-sm" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default NavBar;
