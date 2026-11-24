import React from 'react';

export function WelcomeEmail({ name }: { name: string }) {
  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px' }}>
      <h1>Welcome to Online Academy, {name}!</h1>
      <p>We are excited to have you on board. Explore courses and begin your learning journey today.</p>
    </div>
  );
}
