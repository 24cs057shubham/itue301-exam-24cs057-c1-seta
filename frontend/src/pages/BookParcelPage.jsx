import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function BookParcelPage() {
  const [hubs] = useState([
    { _id: 'hub1', name: 'Ahmedabad Central Hub', city: 'Ahmedabad', isOperational: true },
    { _id: 'hub2', name: 'Surat Sorting Hub', city: 'Surat', isOperational: true },
  ]);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();

  // Calculate estimated charge during render (not in separate state)
  const numericWeight = parseFloat(weightKg);
  const validWeight = !Number.isNaN(numericWeight) && numericWeight >= 0.1 && numericWeight <= 30;
  const baseCharge = validWeight ? 50 + 20 * numericWeight : 0;
  const estimatedCharge = validWeight
    ? Math.round(serviceType === 'express' ? baseCharge * 1.5 : baseCharge)
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!validWeight) {
      setError('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      setSuccess(`Parcel booked! Estimated charge: ₹${estimatedCharge}`);
      setTimeout(() => navigate('/my-parcels'), 800);
    } catch (err) {
      setError(err.message || 'Booking failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="card">
        <h2>Book a Parcel</h2>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} className="form">
          <div className="form-group">
            <label htmlFor="originHubId">Origin Hub</label>
            <select
              id="originHubId"
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              required
            >
              <option value="">-- Select Origin Hub --</option>
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                  {hub.name} ({hub.city}) {!hub.isOperational ? '- Non-Operational' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="destinationCity">Destination City</label>
            <input
              id="destinationCity"
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g., Vadodara"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="weightKg">Weight (kg) [0.1 - 30]</label>
            <input
              id="weightKg"
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="serviceType">Service Type</label>
            <select
              id="serviceType"
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">Standard (₹50 + ₹20/kg)</option>
              <option value="express">Express (1.5x Standard)</option>
            </select>
          </div>

          <div className="charge-preview">
            <strong>Estimated Charge:</strong> ₹{estimatedCharge}
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Booking...' : 'Book Parcel'}
          </button>
        </form>
      </div>
    </div>
  );
}
