import React from 'react';

export function PaymentReceiptTemplate({
  name,
  courseTitle,
  amountFormatted,
  txRef,
}: {
  name: string;
  courseTitle: string;
  amountFormatted: string;
  txRef: string;
}) {
  return (
    <div style={{ fontFamily: 'sans-serif', padding: '20px' }}>
      <h1>Payment Receipt</h1>
      <p>Dear {name}, thank you for your purchase.</p>
      <ul>
        <li><strong>Course:</strong> {courseTitle}</li>
        <li><strong>Amount Paid:</strong> {amountFormatted}</li>
        <li><strong>Reference:</strong> {txRef}</li>
      </ul>
    </div>
  );
}
