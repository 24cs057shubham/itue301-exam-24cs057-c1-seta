import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <Link to={token ? '/my-parcels' : '/'}>SwiftParcel</Link>
      </div>
      <div className="navbar-links">
        {!token ? (
          <Link to="/">Login</Link>
        ) : (
          <>
            <Link to="/book">Book Parcel</Link>
            <Link to="/my-parcels">My Parcels</Link>
            {(role === 'agent' || role === 'admin') && (
              <Link to="/agent">Agent Panel</Link>
            )}
            <span className="navbar-user">
              {customer?.name} ({role})
            </span>
            <button type="button" className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}
