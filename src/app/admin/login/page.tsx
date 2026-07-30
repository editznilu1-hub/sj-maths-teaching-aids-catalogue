'use client';

import React, { useState } from 'react';
import { loginAdminUser, sendAdminPasswordResetEmail } from '@/lib/store';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isForgotMode, setIsForgotMode] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const router = useRouter();

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    setIsLoggingIn(true);
    try {
      const user = await loginAdminUser(email, password);
      if (user) {
        setFeedback({ type: 'success', text: 'Admin logged in successfully! Redirecting to Dashboard...' });
        setTimeout(() => {
          router.push('/admin/dashboard');
        }, 500);
      }
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Authentication failed. Please check credentials.' });
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setFeedback({ type: 'error', text: 'Please enter a valid admin email address.' });
      return;
    }
    setFeedback(null);
    setIsLoggingIn(true);
    try {
      await sendAdminPasswordResetEmail(email);
      setFeedback({ type: 'success', text: `Password reset email sent to ${email}. Check your inbox.` });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err?.message || 'Failed to send reset email.' });
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div style={{ maxWidth: '480px', margin: '40px auto', padding: '0 16px' }}>
      <div className="modal-card small" style={{ width: '100%', border: '1px solid var(--border-color)', background: 'var(--bg-card)' }}>
        <div className="modal-header center" style={{ marginBottom: '20px', textAlign: 'center' }}>
          <img src="/images/Logo.png" alt="SJ Logo" style={{ height: '54px', marginBottom: '10px' }} />
          <h3 style={{ color: 'var(--brand-gold)' }}>
            {isForgotMode ? 'Reset Admin Password' : 'Admin Portal Login'}
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            {isForgotMode ? 'Send password reset link to admin email' : 'Protected Firebase Admin Access'}
          </p>
        </div>

        {feedback && (
          <div
            style={{
              padding: '10px 14px',
              borderRadius: '8px',
              marginBottom: '16px',
              fontWeight: 600,
              fontSize: '0.85rem',
              backgroundColor: feedback.type === 'success' ? 'rgba(16,185,129,0.15)' : 'rgba(244,63,94,0.15)',
              color: feedback.type === 'success' ? '#34d399' : '#f87171',
              border: `1px solid ${feedback.type === 'success' ? 'rgba(16,185,129,0.4)' : 'rgba(244,63,94,0.4)'}`,
            }}
          >
            <i className={`fa-solid ${feedback.type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation'}`} style={{ marginRight: '8px' }}></i>
            {feedback.text}
          </div>
        )}

        {!isForgotMode ? (
          <form onSubmit={handleLoginSubmit} autoComplete="off">
            <div className="form-group">
              <label htmlFor="adminEmailInput">Admin Email Address *</label>
              <input
                type="email"
                id="adminEmailInput"
                className="form-control"
                placeholder="Enter admin email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="adminPasswordInput">Password *</label>
              <input
                type="password"
                id="adminPasswordInput"
                className="form-control"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary full-width" style={{ marginBottom: '12px' }} disabled={isLoggingIn}>
              <i className={`fa-solid ${isLoggingIn ? 'fa-spinner fa-spin' : 'fa-lock'}`}></i>{' '}
              {isLoggingIn ? 'Authenticating...' : 'Login to Admin Portal'}
            </button>
            <div style={{ textAlign: 'center' }}>
              <button
                type="button"
                onClick={() => {
                  setIsForgotMode(true);
                  setFeedback(null);
                }}
                className="btn btn-outline btn-sm"
                style={{ border: 'none', color: 'var(--brand-sky)', textDecoration: 'underline' }}
              >
                Forgot Admin Password?
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleForgotSubmit} autoComplete="off">
            <div className="form-group">
              <label htmlFor="forgotEmailInput">Admin Email Address *</label>
              <input
                type="email"
                id="forgotEmailInput"
                className="form-control"
                placeholder="Enter registered admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary full-width" style={{ marginBottom: '12px' }} disabled={isLoggingIn}>
              <i className={`fa-solid ${isLoggingIn ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`}></i>{' '}
              {isLoggingIn ? 'Sending Reset Email...' : 'Send Password Reset Email'}
            </button>
            <div style={{ textAlign: 'center' }}>
              <button
                type="button"
                onClick={() => {
                  setIsForgotMode(false);
                  setFeedback(null);
                }}
                className="btn btn-outline btn-sm"
                style={{ border: 'none', color: 'var(--brand-sky)', textDecoration: 'underline' }}
              >
                &larr; Back to Admin Login
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
