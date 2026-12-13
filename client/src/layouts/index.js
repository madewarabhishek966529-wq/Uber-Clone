import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Car, LogOut, MapPin, User } from 'lucide-react';
import { logout } from '../features/userSlice';

export function Header() {
  const { isAuthenticated, user } = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const linkClass = (path) =>
    `rounded-full px-3 py-1.5 text-sm ${
      location.pathname === path ? 'bg-white text-black' : 'text-gray-300 hover:text-white'
    }`;

  return (
    <header className="bg-black text-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2 font-semibold">
          <Car size={22} />
          Uber Clone
        </Link>
        {isAuthenticated && (
          <nav className="hidden items-center gap-2 md:flex">
            <Link className={linkClass('/dashboard')} to="/dashboard">
              Home
            </Link>
            <Link className={linkClass('/book')} to="/book">
              Book
            </Link>
            <Link className={linkClass('/rides/history')} to="/rides/history">
              History
            </Link>
            <Link className={linkClass('/profile')} to="/profile">
              {user?.name || 'Profile'}
            </Link>
            <button
              className="ml-2 rounded-full bg-white px-3 py-1.5 text-sm text-black"
              onClick={() => {
                dispatch(logout());
                navigate('/');
              }}
            >
              <span className="inline-flex items-center gap-1">
                <LogOut size={14} /> Logout
              </span>
            </button>
          </nav>
        )}
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="border-t bg-white py-6 text-center text-sm text-gray-500">
      Uber Clone · passenger app
    </footer>
  );
}

export function Main({ children }) {
  return <main className="mx-auto min-h-[calc(100vh-160px)] w-full max-w-6xl px-4 py-8">{children}</main>;
}

export function Container({ children }) {
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Header />
      <Main>{children}</Main>
      <Footer />
    </div>
  );
}

export { MapPin, User };
