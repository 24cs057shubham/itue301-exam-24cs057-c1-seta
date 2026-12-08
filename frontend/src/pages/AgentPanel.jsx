import { useState } from 'react';

export default function AgentPanel() {
  const [hubs, setHubs] = useState([]);
  const [parcelId, setParcelId] = useState('');
  const [nextStatus, setNextStatus] = useState('in-transit');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleToggleHub = (hub) => {
    setHubs((prev) =>
      prev.map((h) =>
        h._id === hub._id ? { ...h, isOperational: !h.isOperational } : h
      )
    );
  };

  const handleUpdateStatus = (e) => {
    e.preventDefault();
    setError('');
    setMessage(`Updated parcel ${parcelId} to ${nextStatus}`);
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

            <button type="submit" className="btn btn-primary">
              Update Status
            </button>
          </form>
        </div>

        <div className="card">
          <h3>Hub Management</h3>
          {hubs.length === 0 ? (
            <p className="empty-text">No hubs loaded.</p>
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
