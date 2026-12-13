import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { cancelRide, fetchRideHistory } from '../features/rideSlice';

export function RideHistoryPage() {
  const dispatch = useDispatch();
  const { history } = useSelector((state) => state.rides);

  useEffect(() => {
    dispatch(fetchRideHistory());
  }, [dispatch]);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Ride history</h1>
      {history.length === 0 && <p className="text-gray-500">No rides yet. Book one to get started.</p>}
      <div className="space-y-3">
        {history.map((ride) => (
          <div key={ride._id} className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm">
            <div>
              <p className="font-medium capitalize">{ride.vehicleType} · {ride.status}</p>
              <p className="text-sm text-gray-500">₹{ride.estimatedFare} · {ride.distance} km</p>
            </div>
            {['searching', 'requested', 'accepted'].includes(ride.status) && (
              <button
                className="rounded-full border px-3 py-1 text-sm"
                onClick={() => dispatch(cancelRide(ride._id))}
              >
                Cancel
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
