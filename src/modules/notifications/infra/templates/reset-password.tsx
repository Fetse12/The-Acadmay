import React from 'react';

export function ResetPasswordTemplate({ name, url }: { name: string; url: string }) {
  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px' }}>
      <h1>Reset Your Password, {name}</h1>
      <p>You requested a password reset. Click the button below to choose a new password. Valid for 1 hour.</p>
      <a href={url} style={{ display: 'inline-block', padding: '10px 20px', background: '#0284c7', color: '#fff', borderRadius: '6px', textDecoration: 'none' }}>
        Reset Password
      </a>
    </div>
  );
}
