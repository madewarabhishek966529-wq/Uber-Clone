import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { clearError, login, register } from '../features/userSlice';

export function LoginPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((state) => state.user);

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);

  const onChange = (event) => {
    setForm((prev) => ({ ...prev, [event.target.name]: event.target.value }));
  };

  const onSubmit = (event) => {
    event.preventDefault();
    dispatch(clearError());
    if (mode === 'login') {
      dispatch(login({ email: form.email, password: form.password }));
    } else {
      dispatch(
        register({
          name: form.name,
          email: form.email,
          phone: form.phone,
          password: form.password,
          role: 'passenger',
        })
      );
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-2xl bg-white p-8 shadow-sm">
      <h1 className="mb-1 text-2xl font-bold">{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
      <p className="mb-6 text-sm text-gray-500">Book a ride in a few taps.</p>
      {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      <form className="space-y-4" onSubmit={onSubmit}>
        {mode === 'register' && (
          <>
            <input
              className="w-full rounded-xl border px-4 py-3"
              name="name"
              placeholder="Full name"
              value={form.name}
              onChange={onChange}
              required
            />
            <input
              className="w-full rounded-xl border px-4 py-3"
              name="phone"
              placeholder="10-digit phone"
              value={form.phone}
              onChange={onChange}
              required
            />
          </>
        )}
        <input
          className="w-full rounded-xl border px-4 py-3"
          name="email"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={onChange}
          required
        />
        <input
          className="w-full rounded-xl border px-4 py-3"
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={onChange}
          required
        />
        <button
          className="w-full rounded-xl bg-black py-3 font-medium text-white disabled:opacity-60"
          disabled={loading}
        >
          {loading ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Sign up'}
        </button>
      </form>
      <button
        className="mt-4 text-sm text-gray-600 underline"
        onClick={() => {
          dispatch(clearError());
          setMode(mode === 'login' ? 'register' : 'login');
        }}
      >
        {mode === 'login' ? 'Need an account? Sign up' : 'Already have an account? Log in'}
      </button>
    </div>
  );
}
