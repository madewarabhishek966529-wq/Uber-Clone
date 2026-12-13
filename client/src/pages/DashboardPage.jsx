import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Clock, MapPin, User } from 'lucide-react';

export function DashboardPage() {
  const { user } = useSelector((state) => state.user);

  return (
    <div>
      <h1 className="mb-2 text-3xl font-bold">Hi, {user?.name?.split(' ')[0] || 'there'}</h1>
      <p className="mb-8 text-gray-500">Where would you like to go?</p>
      <div className="grid gap-4 md:grid-cols-3">
        <Link to="/book" className="rounded-2xl bg-black p-6 text-white shadow-sm">
          <MapPin className="mb-4" />
          <h2 className="text-lg font-semibold">Book a ride</h2>
          <p className="mt-1 text-sm text-gray-300">Estimate fare and request a driver.</p>
        </Link>
        <Link to="/rides/history" className="rounded-2xl bg-white p-6 shadow-sm">
          <Clock className="mb-4" />
          <h2 className="text-lg font-semibold">Ride history</h2>
          <p className="mt-1 text-sm text-gray-500">See your recent trips.</p>
        </Link>
        <Link to="/profile" className="rounded-2xl bg-white p-6 shadow-sm">
          <User className="mb-4" />
          <h2 className="text-lg font-semibold">Profile</h2>
          <p className="mt-1 text-sm text-gray-500">Update your account details.</p>
        </Link>
      </div>
    </div>
  );
}
