import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { bookRide, estimateFare } from '../features/rideSlice';

const VEHICLES = ['bike', 'autorickshaw', 'minicar', 'sedan', 'suv'];

export function BookRidePage() {
  const dispatch = useDispatch();
  const { estimate, currentRide, loading, error } = useSelector((state) => state.rides);
  const [form, setForm] = useState({
    pickupLatitude: '17.3850',
    pickupLongitude: '78.4867',
    destinationLatitude: '17.4486',
    destinationLongitude: '78.3908',
    vehicleType: 'sedan',
  });
  const [message, setMessage] = useState('');

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const payload = {
    ...form,
    pickupLatitude: Number(form.pickupLatitude),
    pickupLongitude: Number(form.pickupLongitude),
    destinationLatitude: Number(form.destinationLatitude),
    destinationLongitude: Number(form.destinationLongitude),
  };

  const onEstimate = async (event) => {
    event.preventDefault();
    setMessage('');
    dispatch(estimateFare(payload));
  };

  const onBook = async () => {
    const result = await dispatch(
      bookRide({
        ...payload,
        estimatedFare: estimate?.estimatedFare,
        distance: estimate?.distance,
        duration: estimate?.duration,
      })
    );
    if (bookRide.fulfilled.match(result)) {
      setMessage('Ride booked. Searching for a driver...');
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <form className="rounded-2xl bg-white p-6 shadow-sm" onSubmit={onEstimate}>
        <h1 className="mb-4 text-2xl font-bold">Book a ride</h1>
        <p className="mb-4 text-sm text-gray-500">
          Default points are Hyderabad Charminar → HITEC City. Replace with your coordinates if needed.
        </p>
        {error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
        {message && <p className="mb-3 rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700">{message}</p>}
        <div className="grid grid-cols-2 gap-3">
          <label className="text-sm">
            Pickup lat
            <input className="mt-1 w-full rounded-xl border px-3 py-2" name="pickupLatitude" value={form.pickupLatitude} onChange={onChange} />
          </label>
          <label className="text-sm">
            Pickup lng
            <input className="mt-1 w-full rounded-xl border px-3 py-2" name="pickupLongitude" value={form.pickupLongitude} onChange={onChange} />
          </label>
          <label className="text-sm">
            Destination lat
            <input className="mt-1 w-full rounded-xl border px-3 py-2" name="destinationLatitude" value={form.destinationLatitude} onChange={onChange} />
          </label>
          <label className="text-sm">
            Destination lng
            <input className="mt-1 w-full rounded-xl border px-3 py-2" name="destinationLongitude" value={form.destinationLongitude} onChange={onChange} />
          </label>
        </div>
        <label className="mt-4 block text-sm">
          Vehicle
          <select className="mt-1 w-full rounded-xl border px-3 py-2" name="vehicleType" value={form.vehicleType} onChange={onChange}>
            {VEHICLES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>
        <button className="mt-5 w-full rounded-xl bg-black py-3 text-white" disabled={loading}>
          {loading ? 'Calculating...' : 'Get fare estimate'}
        </button>
      </form>
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-xl font-semibold">Estimate</h2>
        {!estimate && <p className="text-gray-500">Request an estimate to see fare, distance, and time.</p>}
        {estimate && (
          <div className="space-y-2">
            <p>
              Fare: <strong>₹{estimate.estimatedFare}</strong>
            </p>
            <p>Distance: {estimate.distance} km</p>
            <p>Duration: {estimate.duration} min</p>
            <p>Vehicle: {estimate.vehicleType}</p>
            <button className="mt-4 w-full rounded-xl bg-uber-green py-3 font-medium text-white" onClick={onBook}>
              Confirm booking
            </button>
          </div>
        )}
        {currentRide && (
          <div className="mt-6 rounded-xl bg-gray-50 p-4 text-sm">
            <p className="font-medium">Latest ride</p>
            <p>Status: {currentRide.status}</p>
            <p>ID: {currentRide._id}</p>
          </div>
        )}
      </div>
    </div>
  );
}
