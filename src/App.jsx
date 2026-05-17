import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import AuthPage from './pages/AuthPage';
import NewIssuePage from './pages/NewIssuePage';
import IssueDetailPage from './pages/IssueDetailPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth" element={<AuthPage />} />
          <Route path="/new" element={<NewIssuePage />} />
          <Route path="/issues/:id" element={<IssueDetailPage />} />
          <Route path="*" element={
            <div style={{ textAlign: 'center', padding: '80px 24px' }}>
              <p style={{ fontFamily: 'var(--font-display)', fontSize: '1.5rem', marginBottom: '12px' }}>
                Page not found
              </p>
              <a href="/" style={{ color: 'var(--accent)', fontSize: '0.9rem' }}>Back to all reports</a>
            </div>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
