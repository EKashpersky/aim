import { ProductInput } from '@models/product';

import { db } from './index'
import {
  currencies,
  productTypes,
  businesses,
  users,
} from './schema'
import { createReceiptWithProducts } from './queries/receipts';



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
}



async function main() {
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
    .onConflictDoNothing()

  const product_BTC = {
    title: 'Фізичний Bitcoin',
    serialNumber: 'BTC-PHYS-0000001',
    description: 'Аксесуарний товар у металевому корпусі. Не має жодної цінності окрім металевої. Стабільніший за біткоїн.',
    isNew: true,
    productTypeId: 1,
    warrantyDuration: 3650,
    prices: [
      { currencyId: 1, a3c: 'UAH', sign: '₴', value: '90.00' },
      { currencyId: 2, a3c: 'USD', sign: '$' , value: '2.00' },
    ],
    photos: [
      '12068929.jpg',
      '12068938.jpg',
      '12068945.jpg',
      '12068948.jpg',
      '12068959.jpg',
      '12068963.jpg',
      '16239100.jpg',
    ],
  } satisfies ProductInput;

  const product_MUG = {
    title: 'Кружка «Ще одна»',
    serialNumber: 'MUG-ONE-MORE-0000001',
    description: 'Керамічна, 350 мл. Напис випалений, не стирається. Тримає тепло приблизно як будь-яка інша кружка такого розміру',
    isNew: true,
    productTypeId: 2,
    warrantyDuration: 3650,
    prices: [
      { currencyId: 1, a3c: 'UAH', sign: '₴', value: '3600.00 ' },
      { currencyId: 2, a3c: 'USD', sign: '$' , value: '87.00' },
    ],
    photos: [
      'wB9wqY0t.jpg',
    ],
  } satisfies ProductInput;

  const product_LGDisplay = {
    title: 'LG 4K UHD TV',
    serialNumber: 'LG-4K-UHD-0000001',
    description: '4K UHD TV 40 дюймів. Відтворює якісний відеоконтент.',
    isNew: true,
    productTypeId: 3,
    warrantyDuration: 3650,
    prices: [
      { currencyId: 1, a3c: 'UAH', sign: '₴', value: '88889.00 ' },
      { currencyId: 2, a3c: 'USD', sign: '$' , value: '1950.00' },
    ],
    photos: [
      'kB7dmC9b.jpg',
      'lZ5lM4df.jpg',
      'rU3azR5k.jpg',
      'uQ3rqPoi.jpg',
      'a8tF9cnD.jpg',
      'vYpvU0hd.jpg',
      'bI2ewC0r.jpg'
    ],
  } satisfies ProductInput;

  function generateSerial(prefix: string, start: number, length = 7): string {
    return `${prefix}-${start.toString().padStart(length, '0')}`
  }

  function expandProducts(template: ProductInput, count: number): ProductInput[] {
    const parts = template.serialNumber.split('-');
    const start = parseInt(parts.pop()!, 10);
    const prefix = parts.join('-');
    const withWarranty = Math.floor(count / 2);

    return Array.from({ length: count }, (_, i) => ({
      ...template,
      serialNumber: generateSerial(prefix, start + i),
      warrantyStartDate: i < withWarranty ? new Date() : null,
    }));
  }

  const amount = 10;

  await createReceiptWithProducts({
    businessId: 1,
    userId: 1,
    title: 'Партія фізичних Bitcoin',
    products: expandProducts(product_BTC, amount),
  });

  await createReceiptWithProducts({
    businessId: 1,
    userId: 1,
    title: 'Партія фірмових кружок «Ще одна»',
    products: expandProducts(product_MUG, amount),
  });

  await createReceiptWithProducts({
    businessId: 1,
    userId: 1,
    title: 'Партія дисплеїв LG 4K',
    products: expandProducts(product_LGDisplay, amount),
  });
}

main().catch((err) => {
  console.error(err)
  process.exit(1);
}).finally(() => {
  process.exit(0);
});