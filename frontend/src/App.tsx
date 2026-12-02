import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './App.css'

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import TopNav from './components/TopNav';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Machines from './pages/Machines';
import Logs from './pages/Logs';
import MachineHistory from './pages/MachineHistory';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  if (isLoading) return <div>Loading…</div>;
  return user ? children : <Navigate to="/login" replace />;
}

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
    <BrowserRouter>
      <TopNav />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/machines" element={<PrivateRoute><Machines /></PrivateRoute>} />
        <Route path="/logs" element={<PrivateRoute><Logs /></PrivateRoute>} />
        <Route path="/machines/:code/history" element={<PrivateRoute><MachineHistory /></PrivateRoute>} />
        {/* Settings placeholder */}
        <Route path="/settings" element={<PrivateRoute><div className='p-4'>Settings page (to be implemented)</div></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App
