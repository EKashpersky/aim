'use server'


import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { signToken } from '@lib/jwt';



export default async function login(
  email: string,
  password: string,
  destinationUrl: string
) {
  const token = await signToken(email, password);

  (await cookies()).set('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production' && process.env.FORCE_UNSAFE_COOKIE !== 'true',
    path: '/',
    sameSite: 'lax'
  });

  redirect(destinationUrl);
}

export async function logout(destinationUrl: string) {
  (await cookies()).delete('token');

  redirect(destinationUrl);
}