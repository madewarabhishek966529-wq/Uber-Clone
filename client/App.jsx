import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Provider } from 'react-redux';
import store from './src/store';
import { axiosInterceptor } from './src/services/api';
import { Container, Header, Nav, Main, Footer } from './src/layouts';
import { LoginPage } from './src/pages';
import { DashboardPage } from './src/pages';
import { BookRidePage } from './src/pages';
import { RideHistoryPage } from './src/pages';
import { ProfilePage } from './src/pages';
import { NotFoundPage } from './src/pages';
import { LoadingSpinner } from './src/components';

import './tailwind.css';

function App() {
  return (
    <Router>
      <Container>
        <Header />
        <Main>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/book" element={<BookRidePage />} />
            <Route path="/rides/history" element={<RideHistoryPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Main>
        <Footer />
      </Container>
    </Router>
  );
}

export default App;