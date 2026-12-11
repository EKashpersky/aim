import { db } from './index';
import {
  currencies,
  productTypes,
  businesses,
  users,
} from './schema';
import { seedReceipts } from './seed-receipts';


const CONFIG = {
  currencies: [
    { id: 1, a3c: 'UAH', sign: '₴' },
    { id: 2, a3c: 'USD', sign: '$' },
  ],

  productTypes: [
    { name: 'accessories' },
    { name: 'appliances' },
    { name: 'electronics' },
  ],

  business: {
    name: 'BEM Technologies',
  },

  user: {
    email: 'user@bem.bem',
    isActive: true,
    defaultCurrency: 1,
    locale: 'uk',
  },
};


export async function seedBase() {
  await db
    .insert(currencies)
    .values(CONFIG.currencies)
    .onConflictDoNothing();

  await db
    .insert(productTypes)
    .values(CONFIG.productTypes)
    .onConflictDoNothing();

  const [business] = await db
    .insert(businesses)
    .values({ name: CONFIG.business.name })
    .onConflictDoNothing()
    .returning();

  const businessId = business?.id ?? (
    await db.select().from(businesses).limit(1)
  )[0].id;

  await db
    .insert(users)
    .values({
      businessId,
      firstName: 'Admin',
      lastName: 'Admin',
      email: CONFIG.user.email,
      isActive: CONFIG.user.isActive,
      defaultCurrency: CONFIG.user.defaultCurrency,
      locale: CONFIG.user.locale,
    })
    .onConflictDoNothing();

  await seedReceipts();
}

const isDirectRun = typeof process !== 'undefined'
  && process.argv[1]?.includes('seed-base');

if (isDirectRun) {
  seedBase()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
