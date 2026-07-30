'use client';

import React, { useEffect } from 'react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled Application Error:', error);
  }, [error]);

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0B0F19',
      color: '#F8FAFC',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '24px',
      textAlign: 'center',
      fontFamily: "'Plus Jakarta Sans', sans-serif"
    }}>
      <div style={{
        background: '#131B2E',
        border: '1px solid rgba(255, 255, 255, 0.08)',
        borderRadius: '20px',
        padding: '36px 28px',
        maxWidth: '480px',
        width: '100%',
        boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
      }}>
        <i className="fa-solid fa-triangle-exclamation" style={{ fontSize: '3rem', color: '#F43F5E', marginBottom: '16px' }}></i>
        <h2 style={{ fontSize: '1.5rem', color: '#F59E0B', marginBottom: '8px' }}>Something went wrong</h2>
        <p style={{ color: '#94A3B8', fontSize: '0.9rem', marginBottom: '24px' }}>
          An error occurred while loading this page. Click below to try again.
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => reset()}
            style={{
              background: 'linear-gradient(135deg, #F59E0B, #D97706)',
              color: '#000',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '8px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
          >
            Try Again
          </button>
          <a
            href="/"
            style={{
              background: 'transparent',
              color: '#38BDF8',
              border: '1px solid rgba(56, 189, 248, 0.4)',
              padding: '10px 20px',
              borderRadius: '8px',
              fontWeight: 600,
              textDecoration: 'none'
            }}
          >
            Go Home
          </a>
        </div>
      </div>
    </div>
  );
}
