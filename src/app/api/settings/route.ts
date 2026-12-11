import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

import { getSettingsUser, updateUserSettings } from '@db/queries/users';
import { routing } from '@i18n/routing';
import { verifyToken } from '@lib/jwt';


const locales = routing.locales as readonly string[];

async function currentEmail() {
  const token = (await cookies()).get('token')?.value;
  if (!token) return null;
  const payload = await verifyToken(token);
  return payload?.email ?? null;
}

export async function GET() {
  try {
    const settings = await getSettingsUser(await currentEmail());
    if (!settings) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    return NextResponse.json(settings);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to load settings' }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const body = await request.json() as { currencyId?: unknown; locale?: unknown };
    const currencyId = Number(body.currencyId);
    const locale = String(body.locale ?? '');

    if (!Number.isInteger(currencyId) || !locales.includes(locale)) {
      return NextResponse.json({ error: 'Invalid settings' }, { status: 400 });
    }

    const current = await getSettingsUser(await currentEmail());
    if (!current) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    if (!current.currencies.some((currency) => Number(currency.id) === currencyId)) {
      return NextResponse.json({ error: 'Unknown currency' }, { status: 400 });
    }

    const updated = await updateUserSettings(current.id, currencyId, locale);
    return NextResponse.json(updated);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 });
  }
}
