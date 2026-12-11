import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

import { seedBase } from '@db/seed-base';
import { verifyToken } from '@lib/jwt';


export async function POST() {
  try {
    const token = (await cookies()).get('token')?.value;
    if (!token || !(await verifyToken(token))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await seedBase();
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error(error);
    const message = error instanceof Error ? error.message : 'Seed failed';
    return NextResponse.json({ ok: false, error: message }, { status: 409 });
  }
}
