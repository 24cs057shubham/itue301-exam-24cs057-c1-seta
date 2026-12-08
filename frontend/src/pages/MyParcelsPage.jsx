import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [cancellingId, setCancellingId] = useState(null);

  const handleCancel = (parcelId) => {
    setCancellingId(parcelId);
    setParcels((prev) =>
      prev.map((p) => (p._id === parcelId ? { ...p, status: 'cancelled' } : p))
    );
    setCancellingId(null);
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

      {filteredParcels.length === 0 ? (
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
