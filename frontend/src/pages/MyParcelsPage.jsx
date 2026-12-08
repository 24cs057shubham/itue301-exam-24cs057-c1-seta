import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { apiRequest } from '../api/api';
import ParcelCard from '../components/ParcelCard';

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [cancellingId, setCancellingId] = useState(null);

  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const handleUnauthorized = () => {
    logout();
    navigate('/', { replace: true });
  };

  useEffect(() => {
    let isMounted = true;

    async function fetchMyParcels() {
      setLoading(true);
      setError('');
      try {
        const data = await apiRequest('/parcels/my', {
          token,
          onUnauthorized: handleUnauthorized,
        });
        if (isMounted) {
          setParcels(data.parcels || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Failed to fetch parcels');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchMyParcels();
    return () => {
      isMounted = false;
    };
  }, [token]);

  const handleCancel = async (parcelId) => {
    setError('');
    setCancellingId(parcelId);

    try {
      const data = await apiRequest(`/parcels/${parcelId}/cancel`, {
        method: 'PATCH',
        token,
        onUnauthorized: handleUnauthorized,
      });

      // Update cancelled parcel in state without refetching
      setParcels((prev) =>
        prev.map((p) => (p._id === parcelId ? data.parcel : p))
      );
    } catch (err) {
      setError(err.message || 'Could not cancel parcel');
    } finally {
      setCancellingId(null);
    }
  };

  const filteredParcels =
    statusFilter === 'all'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>My Parcels</h2>
        <div className="filter-group">
          <label htmlFor="statusFilter">Filter by Status:</label>
          <select
            id="statusFilter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All</option>
            <option value="booked">Booked</option>
            <option value="in-transit">In Transit</option>
            <option value="out-for-delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p className="empty-text">Loading parcels...</p>
      ) : filteredParcels.length === 0 ? (
        <p className="empty-text">No parcels found.</p>
      ) : (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              parcel={parcel}
              onCancel={handleCancel}
              isCancelling={cancellingId === parcel._id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
