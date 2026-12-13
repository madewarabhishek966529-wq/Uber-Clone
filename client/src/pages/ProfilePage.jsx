import { useState } from 'react';
import { useSelector } from 'react-redux';
import { axiosInstance } from '../services/api';

export function ProfilePage() {
  const { user } = useSelector((state) => state.user);
  const [phone, setPhone] = useState(user?.phone || '');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const onSubmit = async (event) => {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      await axiosInstance.put('/passengers/profile', { phone });
      setMessage('Profile updated');
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data?.errors?.[0]?.msg || 'Update failed');
    }
  };

  return (
    <div className="mx-auto max-w-lg rounded-2xl bg-white p-6 shadow-sm">
      <h1 className="mb-6 text-2xl font-bold">Profile</h1>
      {message && <p className="mb-3 text-sm text-green-700">{message}</p>}
      {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
      <p className="mb-2 text-sm text-gray-500">Name</p>
      <p className="mb-4 font-medium">{user?.name}</p>
      <p className="mb-2 text-sm text-gray-500">Email</p>
      <p className="mb-4 font-medium">{user?.email}</p>
      <form onSubmit={onSubmit}>
        <label className="text-sm text-gray-500">
          Phone
          <input className="mt-1 mb-4 w-full rounded-xl border px-4 py-3" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <button className="w-full rounded-xl bg-black py-3 text-white">Save</button>
      </form>
    </div>
  );
}
