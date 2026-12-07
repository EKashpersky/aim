import { eq } from 'drizzle-orm';

import { db } from '..';
import { currencies, users } from '../schema';


export async function createUser(
  businessId: number,
  firstName: string,
  lastName: string,
  email: string,
  defaultCurrency: number,
  locale = 'en',
) {
  return await db.insert(users).values({
    businessId,
    firstName,
    lastName,
    email,
    defaultCurrency,
    locale,
  }).returning();
}

export async function getSettingsUser(email?: string | null) {
  const user = email
    ? (await db.select().from(users).where(eq(users.email, email)).limit(1))[0]
    : undefined;

  const current = user ?? (await db.select().from(users).limit(1))[0];
  if (!current) return null;

  const currencyRows = await db.select().from(currencies);

  return {
    id: current.id,
    defaultCurrency: current.defaultCurrency,
    locale: current.locale,
    currencies: currencyRows,
  };
}

export async function updateUserSettings(
  id: number,
  defaultCurrency: number,
  locale: string,
) {
  const [updated] = await db
    .update(users)
    .set({ defaultCurrency, locale })
    .where(eq(users.id, id))
    .returning({
      id: users.id,
      defaultCurrency: users.defaultCurrency,
      locale: users.locale,
    });

  return updated ?? null;
}
