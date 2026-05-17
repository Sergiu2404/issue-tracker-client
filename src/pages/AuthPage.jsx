import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import './AuthPage.css';

export default function AuthPage() {
  const { signIn, user } = useAuth();
  const navigate = useNavigate();

  // signin,  signup, confirm
  const [mode, setMode] = useState('signin');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [code, setCode] = useState('');

  // redirect if already signed in
  if (user) {
    navigate('/');
    return null;
  }

  function clearMessages() { setError(''); setSuccess(''); }

  async function handleSignIn(e) {
    e.preventDefault();
    clearMessages();
    if (!email || !password) return setError('Email and password are required');
    setLoading(true);
    try {
      await signIn(email, password);
      navigate('/');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Sign in failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleSignUp(e) {
    e.preventDefault();
    clearMessages();
    if (!email || !password || !username) return setError('All fields required');
    if (password.length < 8) return setError('Password must be at least 8 characters, contain lowercase, uppercase, digit, special char');
    setLoading(true);
    try {
      await authApi.signUp(email, password, username);
      setSuccess('Account created, check your email for the confirmation code');
      setMode('confirm');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Sign up failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirm(e) {
    e.preventDefault();
    clearMessages();
    if (!email || !code) return setError('Email and confirmation code required');
    setLoading(true);
    try {
      await authApi.confirm(email, code);
      setSuccess('Account confirmed! You can now sign in');
      setMode('signin');
    } catch (err) {
      const msg = err?.response?.data?.message || 'Confirmation failed';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="auth-page fade-up">
      <div className="auth-box">
        {/* Tabs */}
        <div className="auth-tabs">
          <button
            className={`auth-tab ${mode === 'signin' ? 'active' : ''}`}
            onClick={() => { setMode('signin'); clearMessages(); }}
          >
            Sign in
          </button>
          <button
            className={`auth-tab ${mode === 'signup' || mode === 'confirm' ? 'active' : ''}`}
            onClick={() => { setMode('signup'); clearMessages(); }}
          >
            Register
          </button>
        </div>

        <div className="auth-body">
          {error && (
            <div className="auth-error">
              <span>⚠</span> {error}
            </div>
          )}
          {success && (
            <div className="auth-success">
              <span>✓</span> {success}
            </div>
          )}

          {/* singin */}
          {mode === 'signin' && (
            <form className="auth-form" onSubmit={handleSignIn} noValidate>
              <div className="auth-field">
                <label htmlFor="si-email">Email</label>
                <input
                  id="si-email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={loading}
                  autoComplete="email"
                />
              </div>
              <div className="auth-field">
                <label htmlFor="si-pw">Password</label>
                <input
                  id="si-pw"
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={loading}
                  autoComplete="current-password"
                />
              </div>
              <button className="auth-submit" type="submit" disabled={loading}>
                {loading ? <><span className="spinner" style={{width:16,height:16}} /> Signing in…</> : 'Sign in'}
              </button>

              <p className="auth-switch">
                No account?{' '}
                <button type="button" className="auth-link" onClick={() => { setMode('signup'); clearMessages(); }}>
                  Register
                </button>
              </p>
            </form>
          )}

          {/* singup */}
          {mode === 'signup' && (
            <form className="auth-form" onSubmit={handleSignUp} noValidate>
              <div className="auth-field">
                <label htmlFor="su-name">Display name</label>
                <input
                  id="su-name"
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="Your name"
                  disabled={loading}
                  autoComplete="name"
                />
              </div>
              <div className="auth-field">
                <label htmlFor="su-email">Email</label>
                <input
                  id="su-email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={loading}
                  autoComplete="email"
                />
              </div>
              <div className="auth-field">
                <label htmlFor="su-pw">Password <span className="field-hint">min 8 characters</span></label>
                <input
                  id="su-pw"
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  disabled={loading}
                  autoComplete="new-password"
                />
              </div>
              <button className="auth-submit" type="submit" disabled={loading}>
                {loading ? <><span className="spinner" style={{width:16,height:16}} /> Creating…</> : 'Create account'}
              </button>

              <p className="auth-switch">
                Already have an account?{' '}
                <button type="button" className="auth-link" onClick={() => { setMode('signin'); clearMessages(); }}>
                  Sign in
                </button>
              </p>
            </form>
          )}

          {/* confirm */}
          {mode === 'confirm' && (
            <form className="auth-form" onSubmit={handleConfirm} noValidate>
              <p className="auth-confirm-hint">
                Enter the 6-digit code sent to <strong>{email || 'your email'}</strong>.
              </p>
              <div className="auth-field">
                <label htmlFor="cf-email">Email</label>
                <input
                  id="cf-email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  disabled={loading}
                />
              </div>
              <div className="auth-field">
                <label htmlFor="cf-code">Confirmation code</label>
                <input
                  id="cf-code"
                  type="text"
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  placeholder="123456"
                  disabled={loading}
                  inputMode="numeric"
                  maxLength={10}
                />
              </div>
              <button className="auth-submit" type="submit" disabled={loading}>
                {loading ? <><span className="spinner" style={{width:16,height:16}} /> Confirming...</> : 'Confirm account'}
              </button>

              <p className="auth-switch">
                Already confirmed?{' '}
                <button type="button" className="auth-link" onClick={() => { setMode('signin'); clearMessages(); }}>
                  Sign in
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
