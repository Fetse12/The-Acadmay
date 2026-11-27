import type { Metadata } from 'next';
import { RegisterFormClient } from './register-form-client';

export const metadata: Metadata = { title: 'Create Student Account | Timhirt Academy' };

export default function RegisterPage() {
  return <RegisterFormClient />;
}
