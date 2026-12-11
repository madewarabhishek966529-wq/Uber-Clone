import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './src/store';
import { authInterceptor } from './src/services/api';
import { DashboardPage } from './src/pages';
import { UserManagementPage } from './src/pages';
import { DriverManagementPage } from './src/pages';
import { RideManagementPage } from './src/pages';
import { PaymentManagementPage } from './src/pages';
import { SettingsPage } from './src/pages';
import { NotFoundPage } from './src/pages';
import { LoadingSpinner } from './src/components';

import './tailwind.css';

function AdminApp() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <nav className="bg-gray-800 text-white">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex h-16 items-center justify-between">
              <div className="font-xl font-bold">Uber Clone Admin</div>
              <div className="hidden md:flex items-center space-x-4">
                <a href="#" className="hover:text-gray-30">Dashboard</a>
                <a href="#" className="hover:text-gray-30">Users</a>
                <a href="#" className="hover:text-gray-30">Drivers</a>
                <a href="#" className="hover:text-gray-30">Rides</a>
                <a href="#" className="hover:text-gray-30">Payments</a>
              </div>
            </div>
          </div>
        </nav>

        <div className="max-w-7xl m-auto p-4">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/users" element={<UserManagementPage />} />
            <Route path="/drivers" element={<DriverManagementPage />} />
            <Route path="/rides" element={<RideManagementPage />} />
            <Route path="/payments" element={<PaymentManagementPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default AdminApp;