import { jwtVerify, SignJWT } from 'jose';
import { cookies } from 'next/headers';



const SECRET = new TextEncoder().encode(process.env.JWT_SECRET);

export async function signToken(email: string, password: string) {
  return await new SignJWT({ email, password })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(SECRET);
}

export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify<{ email: string }>(token, SECRET);
    return payload;
  } catch (error) {
    return null;
  }
}