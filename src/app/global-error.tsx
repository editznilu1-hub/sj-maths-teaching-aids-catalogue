'use client';

import React from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: 0, background: '#0B0F19', color: '#F8FAFC', fontFamily: 'sans-serif' }}>
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
          textAlign: 'center'
        }}>
          <div style={{
            background: '#131B2E',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '20px',
            padding: '36px 28px',
            maxWidth: '480px',
            width: '100%'
          }}>
            <h2 style={{ color: '#F59E0B', marginBottom: '12px' }}>System Exception</h2>
            <p style={{ color: '#94A3B8', fontSize: '0.9rem', marginBottom: '24px' }}>
              An unexpected error occurred. Please refresh or click below.
            </p>
            <button
              onClick={() => reset()}
              style={{
                background: '#F59E0B',
                color: '#000',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '8px',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              Refresh Application
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
