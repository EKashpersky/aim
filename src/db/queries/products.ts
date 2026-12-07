import { asc, eq } from 'drizzle-orm';

import { ProductListItem } from '@models/product';

import { db } from '..';
import { currencies, productPhoto, productPrices, productTypes, products } from '../schema';


export async function getAllProducts(): Promise<ProductListItem[]> {
  const rows = await db
    .select({
      id: products.id,
      title: products.title,
      description: products.description,
      productTypeName: productTypes.name,
      receiptId: products.receiptId,
      warrantyDuration: products.warrantyDuration,
      warrantyStartDate: products.warrantyStartDate,
    })
    .from(products)
    .innerJoin(productTypes, eq(productTypes.id, products.productTypeId));

  const priceRows = await db
    .select({
      productId: productPrices.productId,
      a3c: currencies.a3c,
      sign: currencies.sign,
      value: productPrices.price,
    })
    .from(productPrices)
    .innerJoin(currencies, eq(currencies.id, productPrices.currencyId));

  const photoRows = await db
    .select({
      productId: productPhoto.productId,
      path: productPhoto.path,
    })
    .from(productPhoto)
    .orderBy(asc(productPhoto.id));

  const photosByProduct = new Map<number, string[]>();
  for (const photo of photoRows) {
    const list = photosByProduct.get(photo.productId) ?? [];
    list.push(photo.path);
    photosByProduct.set(photo.productId, list);
  }

  const pricesByProduct = new Map<number, ProductListItem['prices']>();
  for (const price of priceRows) {
    const list = pricesByProduct.get(price.productId) ?? [];
    list.push({ a3c: price.a3c, sign: price.sign, value: price.value });
    pricesByProduct.set(price.productId, list);
  }

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    productTypeName: row.productTypeName,
    receiptId: row.receiptId,
    warrantyDuration: row.warrantyDuration,
    warrantyStartDate: row.warrantyStartDate?.toISOString() ?? null,
    prices: pricesByProduct.get(row.id) ?? [],
    photos: photosByProduct.get(row.id) ?? [],
  }));
}

export async function deleteProduct(id: number) {
  return db.transaction(async (tx) => {
    await tx.delete(productPrices).where(eq(productPrices.productId, id));
    await tx.delete(productPhoto).where(eq(productPhoto.productId, id));
    const deleted = await tx.delete(products).where(eq(products.id, id)).returning({ id: products.id });
    return deleted[0] ?? null;
  });
}
