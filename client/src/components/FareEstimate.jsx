import { useState } from 'react';
import { axiosInstance } from '../services/api';

export const FareEstimate = () => {
  const [vehicleType, setVehicleType] = useState('sedan');
  const [estimatedFare, setEstimatedFare] = useState(null);
  const [loading, setLoading] = useState(false);

  const calculateFare = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.post('/rides/estimate', {
        pickupLatitude: 17.385,
        pickupLongitude: 78.4867,
        destinationLatitude: 17.4486,
        destinationLongitude: 78.3908,
        vehicleType,
      });
      if (response.data.success) {
        setEstimatedFare(response.data.data.estimatedFare);
      }
    } catch (error) {
      console.error('Fare estimation error:', error);
      setEstimatedFare(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm">
      <h3 className="mb-3 font-semibold">Quick fare check</h3>
      <select
        className="mb-3 w-full rounded-xl border px-3 py-2"
        value={vehicleType}
        onChange={(event) => setVehicleType(event.target.value)}
      >
        <option value="bike">bike</option>
        <option value="autorickshaw">autorickshaw</option>
        <option value="minicar">minicar</option>
        <option value="sedan">sedan</option>
        <option value="suv">suv</option>
      </select>
      <button className="w-full rounded-xl bg-black py-2 text-white" onClick={calculateFare} disabled={loading}>
        {loading ? 'Calculating...' : 'Estimate'}
      </button>
      {estimatedFare !== null && <p className="mt-3 font-medium">Estimated fare: ₹{estimatedFare}</p>}
    </div>
  );
};
