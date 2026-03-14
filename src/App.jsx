import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LanguageProvider } from './context/LanguageContext';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import WorkerDashboard from './pages/WorkerDashboard';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Basic session persistence for demo purposes
    const storedUser = localStorage.getItem('civic_user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem('civic_user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('civic_user');
  };

  const ProtectedRoute = ({ children, allowedRole }) => {
    if (!user) return <Navigate to="/login" />;
    if (allowedRole && user.role !== allowedRole) {
      // route them to their respective dashboard
      if (user.role === 'Admin') return <Navigate to="/admin" />;
      if (user.role === 'Worker') return <Navigate to="/worker" />;
      return <Navigate to="/user" />;
    }
    return children;
  };

  return (
    <LanguageProvider>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={
          user ? (
            user.role === 'Admin' ? <Navigate to="/admin" /> :
              user.role === 'Worker' ? <Navigate to="/worker" /> :
                <Navigate to="/user" />
          ) : (
            <LandingPage />
          )
        } />

        <Route path="/login" element={
          user ? (
            user.role === 'Admin' ? <Navigate to="/admin" /> :
              user.role === 'Worker' ? <Navigate to="/worker" /> :
                <Navigate to="/user" />
          ) : (
            <Login onLogin={handleLogin} />
          )
        } />

        <Route path="/signup" element={
          user ? (
            user.role === 'Admin' ? <Navigate to="/admin" /> :
              user.role === 'Worker' ? <Navigate to="/worker" /> :
                <Navigate to="/user" />
          ) : (
            <Signup />
          )
        } />

        <Route path="/user/*" element={
          <ProtectedRoute allowedRole="User">
            <UserDashboard user={user} onLogout={handleLogout} />
          </ProtectedRoute>
        } />

        <Route path="/admin/*" element={
          <ProtectedRoute allowedRole="Admin">
            <AdminDashboard user={user} onLogout={handleLogout} />
          </ProtectedRoute>
        } />

        <Route path="/worker/*" element={
          <ProtectedRoute allowedRole="Worker">
            <WorkerDashboard user={user} onLogout={handleLogout} />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
