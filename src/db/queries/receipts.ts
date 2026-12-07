import { asc, count, eq, inArray, sum } from 'drizzle-orm';

import { ReceiptDetails, ReceiptDBInput } from '@models/receipt';
import { Price, Product } from '@models/product';

import { db } from '../index'
import {
  currencies,
  productPhoto,
  productPrices,
  products,
  receipts
} from '../schema'



export async function createReceiptWithProducts(data: ReceiptDBInput) {
  return await db.transaction(async (tx) => {
    /// Receipt
    const [receipt] = await tx
      .insert(receipts)
      .values({
        businessId: data.businessId,
        title: data.title,
        userId: data.userId,
      })
      .returning()

    /// Products
    for (const p of data.products) {
      const [product] = await tx
        .insert(products)
        .values({
          receiptId: receipt.id,
          title: p.title,
          serialNumber: p.serialNumber,
          description: p.description,
          isNew: p.isNew,
          productTypeId: p.productTypeId,
          warrantyDuration: p.warrantyDuration,
          warrantyStartDate: p.warrantyStartDate ?? null,
        })
        .returning()

      /// Prices
      if (p.prices.length) {
        await tx.insert(productPrices).values(
          p.prices.map((price) => ({
            productId: product.id,
            currencyId: price.currencyId,
            price: price.value,
          }))
        )
      }

      /// Photos
      if (p.photos.length) {
        await tx.insert(productPhoto).values(
          p.photos.map((path) => ({
            productId: product.id,
            path,
          }))
        )
      }
    }

    return receipt;
  });
}



export async function getReceipts() {
  const productCounts = db
    .select({
      receiptId: products.receiptId,
      productsAmount: count(products.id).as('products_amount'),
    })
    .from(products)
    .groupBy(products.receiptId)
    .as('product_counts');

  const priceTotals = db
    .select({
      receiptId: products.receiptId,
      currencyId: currencies.id,
      a3c: currencies.a3c,
      sign: currencies.sign,
      total: sum(productPrices.price).as('total'),
    })
    .from(products)
    .innerJoin(productPrices, eq(productPrices.productId, products.id))
    .innerJoin(currencies, eq(currencies.id, productPrices.currencyId))
    .groupBy(products.receiptId, currencies.id)
    .as('price_totals');

  const rows = await db
    .select({
      id: receipts.id,
      userId: receipts.userId,
      title: receipts.title,
      businessId: receipts.businessId,
      createdAt: receipts.createdAt,
      productsAmount: productCounts.productsAmount,
      currencyId: priceTotals.currencyId,
      a3c: priceTotals.a3c,
      sign: priceTotals.sign,
      total: priceTotals.total,
    })
    .from(receipts)
    .leftJoin(productCounts, eq(productCounts.receiptId, receipts.id))
    .leftJoin(priceTotals, eq(priceTotals.receiptId, receipts.id));

  type tmp = {
    id: number;
    title: string;
    userId: number;
    businessId: number;
    createdAt: Date;
    productsAmount: number;
    totals: { currencyId: number; a3c: string; sign: string; value: string }[];
  };

  const byId = new Map<number, tmp>();

  for (const row of rows) {
    let receipt = byId.get(row.id);
    if (!receipt) {
      receipt = {
        id: row.id,
        title: row.title,
        userId: row.userId,
        businessId: row.businessId,
        createdAt: row.createdAt,
        productsAmount: row.productsAmount ?? 0,
        totals: [],
      };
      byId.set(row.id, receipt);
    }
    if (row.currencyId != null && row.total != null && row.a3c && row.sign) {
      receipt.totals.push({
        currencyId: row.currencyId,
        a3c: row.a3c,
        sign: row.sign,
        value: row.total,
      });
    }
  }

  return [...byId.values()];
}

export async function deleteReceipt(id: number) {
  return db.transaction(async (tx) => {
    const productRows = await tx
      .select({ id: products.id })
      .from(products)
      .where(eq(products.receiptId, id));
    const productIds = productRows.map((row) => row.id);

    if (productIds.length) {
      await tx.delete(productPrices).where(inArray(productPrices.productId, productIds));
      await tx.delete(productPhoto).where(inArray(productPhoto.productId, productIds));
      await tx.delete(products).where(eq(products.receiptId, id));
    }

    const deleted = await tx.delete(receipts).where(eq(receipts.id, id)).returning({ id: receipts.id });
    return deleted[0] ?? null;
  });
}

export async function getReceiptDetails(id: number): Promise<ReceiptDetails | null> {
  const [receipt] = await db.select().from(receipts).where(eq(receipts.id, id));
  if (!receipt) {
    return null;
  }

  const productRows = await db.select().from(products).where(eq(products.receiptId, id));

  const priceRows = await db
    .select({
      productId: productPrices.productId,
      currencyId: currencies.id,
      a3c: currencies.a3c,
      sign: currencies.sign,
      value: productPrices.price,
    })
    .from(productPrices)
    .innerJoin(products, eq(products.id, productPrices.productId))
    .innerJoin(currencies, eq(currencies.id, productPrices.currencyId))
    .where(eq(products.receiptId, id));

  const photoRows = await db
    .select({
      productId: productPhoto.productId,
      path: productPhoto.path,
    })
    .from(productPhoto)
    .innerJoin(products, eq(products.id, productPhoto.productId))
    .where(eq(products.receiptId, id))
    .orderBy(asc(productPhoto.id));

  const pricesByProduct = new Map<number, Price[]>();
  for (const price of priceRows) {
    const list = pricesByProduct.get(price.productId) ?? [];
    list.push({
      currencyId: price.currencyId,
      a3c: price.a3c,
      sign: price.sign,
      value: price.value,
    });
    pricesByProduct.set(price.productId, list);
  }

  const photosByProduct = new Map<number, string[]>();
  for (const photo of photoRows) {
    const list = photosByProduct.get(photo.productId) ?? [];
    list.push(photo.path);
    photosByProduct.set(photo.productId, list);
  }

  const productList: Product[] = productRows.map((product) => ({
    id: product.id,
    title: product.title,
    serialNumber: product.serialNumber,
    description: product.description,
    isNew: product.isNew,
    productTypeId: product.productTypeId,
    warrantyDuration: product.warrantyDuration,
    warrantyStartDate: product.warrantyStartDate,
    prices: pricesByProduct.get(product.id) ?? [],
    photos: photosByProduct.get(product.id) ?? [],
  }));

  const totals = new Map<number, Price>();
  for (const price of priceRows) {
    const current = totals.get(price.currencyId);
    const value = current
      ? (Number(current.value) + Number(price.value)).toFixed(2)
      : price.value;
    totals.set(price.currencyId, {
      currencyId: price.currencyId,
      a3c: price.a3c,
      sign: price.sign,
      value,
    });
  }

  return {
    id: receipt.id,
    userId: receipt.userId,
    title: receipt.title,
    businessId: receipt.businessId,
    createdAt: receipt.createdAt.toISOString(),
    productsAmount: productList.length,
    totals: [...totals.values()],
    products: productList,
  };
}