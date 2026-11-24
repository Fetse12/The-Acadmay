import React from 'react';

export function EnrollmentConfirmationTemplate({
  name,
  courseTitle,
  url,
}: {
  name: string;
  courseTitle: string;
  url: string;
}) {
  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px' }}>
      <h1>You are Enrolled!</h1>
      <p>Hi {name}, you now have full access to <strong>{courseTitle}</strong>.</p>
      <a href={url} style={{ display: 'inline-block', padding: '10px 20px', background: '#16a34a', color: '#fff', borderRadius: '6px', textDecoration: 'none' }}>
        Start Course Now
      </a>
    </div>
  );
}
