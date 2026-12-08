import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/api';

export default function AgentPanel() {
  const [hubs, setHubs] = useState([]);
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const handleUnauthorized = () => {
    logout();
    navigate('/', { replace: true });
  };

  useEffect(() => {
    let isMounted = true;

    async function fetchHubs() {
      setLoadingHubs(true);
      try {
        const data = await apiRequest('/hubs', {
          token,
          onUnauthorized: handleUnauthorized,
        });
        if (isMounted) {
          setHubs(data.hubs || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to load hubs');
        }
      } finally {
        if (isMounted) {
          setLoadingHubs(false);
        }
      }
    }

    fetchHubs();
    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleToggleHub = async (hub) => {
    setError('');
    setMessage('');

    try {
      const data = await apiRequest(`/hubs/${hub._id}`, {
        method: 'PATCH',
        token,
        onUnauthorized: handleUnauthorized,
        body: { isOperational: !hub.isOperational },
      });

      setHubs((prev) =>
        prev.map((h) => (h._id === hub._id ? data.hub : h))
      );
      setMessage(
        `Hub "${data.hub.name}" is now ${data.hub.isOperational ? 'Operational' : 'Non-Operational'}.`
      );
    } catch (err) {
      setError(err.message || 'Failed to update hub');
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setUpdatingStatus(true);

    try {
      const data = await apiRequest(`/parcels/${parcelId.trim()}/status`, {
        method: 'PATCH',
        token,
        onUnauthorized: handleUnauthorized,
        body: { status: nextStatus },
      });

      setMessage(
        `Parcel ${data.parcel.trackingId} status updated to ${data.parcel.status}.`
      );
      setParcelId('');
    } catch (err) {
      setError(err.message || 'Failed to update parcel status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  return (
    <div className="page-container">
      <h2>Agent Operations Panel</h2>

      {error && <div className="alert alert-error">{error}</div>}
      {message && <div className="alert alert-success">{message}</div>}

      <div className="agent-sections">
        <div className="card">
          <h3>Update Parcel Status</h3>
          <form onSubmit={handleUpdateStatus} className="form">
            <div className="form-group">
              <label htmlFor="parcelId">Parcel ID</label>
              <input
                id="parcelId"
                type="text"
                value={parcelId}
                onChange={(e) => setParcelId(e.target.value)}
                placeholder="Enter Parcel MongoDB _id"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="nextStatus">New Status</label>
              <select
                id="nextStatus"
                value={nextStatus}
                onChange={(e) => setNextStatus(e.target.value)}
              >
                <option value="in-transit">in-transit</option>
                <option value="out-for-delivery">out-for-delivery</option>
                <option value="delivered">delivered</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" disabled={updatingStatus}>
              {updatingStatus ? 'Updating...' : 'Update Status'}
            </button>
          </form>
        </div>

        <div className="card">
          <h3>Hub Management</h3>
          {loadingHubs ? (
            <p className="empty-text">Loading hubs...</p>
          ) : hubs.length === 0 ? (
            <p className="empty-text">No hubs found.</p>
          ) : (
            <ul className="hub-list">
              {hubs.map((hub) => (
                <li key={hub._id} className="hub-item">
                  <div>
                    <strong>{hub.name}</strong> ({hub.city} - {hub.pincode})
                    <span
                      className={
                        hub.isOperational
                          ? 'status-badge status-delivered'
                          : 'status-badge status-cancelled'
                      }
                    >
                      {hub.isOperational ? 'Operational' : 'Non-Operational'}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline"
                    onClick={() => handleToggleHub(hub)}
                  >
                    {hub.isOperational ? 'Disable Hub' : 'Enable Hub'}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
