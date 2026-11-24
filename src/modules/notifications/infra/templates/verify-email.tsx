import React from 'react';

export function VerifyEmailTemplate({ name, url }: { name: string; url: string }) {
  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px' }}>
      <h1>Verify Your Email, {name}</h1>
      <p>Please click the button below to verify your email address. This link is valid for 24 hours.</p>
      <a href={url} style={{ display: 'inline-block', padding: '10px 20px', background: '#0284c7', color: '#fff', borderRadius: '6px', textDecoration: 'none' }}>
        Verify Email
      </a>
    </div>
  );
}
