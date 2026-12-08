export default function ParcelCard({ parcel, onCancel, isCancelling }) {
  const statusClass = `status-badge status-${parcel.status}`;

  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="tracking-id">{parcel.trackingId}</span>
          {parcel.serviceType === 'express' && (
            <span className="express-tag">EXPRESS</span>
          )}
        </div>
        <span className={statusClass}>{parcel.status}</span>
      </div>

      <div className="parcel-card-body">
        <p>
          <strong>Destination City:</strong> {parcel.destinationCity}
        </p>
        {parcel.originHubId && typeof parcel.originHubId === 'object' && (
          <p>
            <strong>Origin Hub:</strong> {parcel.originHubId.name} ({parcel.originHubId.city})
          </p>
        )}
        <p>
          <strong>Weight:</strong> {parcel.weightKg} kg
        </p>
        <p>
          <strong>Service Type:</strong> {parcel.serviceType}
        </p>
        <p>
          <strong>Charge:</strong> ₹{parcel.charge}
        </p>
      </div>

      {parcel.status === 'booked' && onCancel && (
        <div className="parcel-card-footer">
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => onCancel(parcel._id)}
            disabled={isCancelling}
          >
            {isCancelling ? 'Cancelling...' : 'Cancel'}
          </button>
        </div>
      )}
    </div>
  );
}
