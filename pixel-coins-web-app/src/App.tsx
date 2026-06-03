import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard/dashboard.tsx';
import Transactions from './pages/Transactions/transactions.tsx';
import Profile from './pages/Profile/profile.tsx';
import Login from './pages/Login/login.tsx';
import Layout from './components/layout.tsx'
import ProtectedRoute from "./components/protectedroute.tsx";

export default function App() {
  return (
      <BrowserRouter>
          <Routes>
              <Route element={<ProtectedRoute />}>
                  <Route element={<Layout />}>
                      <Route path="/" element={<Dashboard />} />
                      <Route path="/transactions" element={<Transactions />} />
                      <Route path="/profile" element={<Profile />} />
                  </Route>
              </Route>

              <Route path="/login" element={<Login />} />
          </Routes>
      </BrowserRouter>
  );
}