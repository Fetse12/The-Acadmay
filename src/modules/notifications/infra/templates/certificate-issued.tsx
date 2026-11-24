import React from 'react';

export function CertificateIssuedTemplate({
  name,
  courseTitle,
  certificateCode,
  url,
}: {
  name: string;
  courseTitle: string;
  certificateCode: string;
  url: string;
}) {
  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px' }}>
      <h1>Congratulations, {name}!</h1>
      <p>You have successfully completed <strong>{courseTitle}</strong>.</p>
      <p>Verification Code: <code>{certificateCode}</code></p>
      <a href={url} style={{ display: 'inline-block', padding: '10px 20px', background: '#0284c7', color: '#fff', borderRadius: '6px', textDecoration: 'none' }}>
        View Certificate
      </a>
    </div>
  );
}
