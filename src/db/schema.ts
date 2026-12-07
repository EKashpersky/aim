import {
  boolean,
  decimal,
  integer,
  pgTable,
  serial,
  smallint,
  smallserial,
  text,
  timestamp,
  unique,
  varchar
} from 'drizzle-orm/pg-core';



export const businesses = pgTable('businesses', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 32 }).notNull().unique(),
});

export const currencies = pgTable('currencies', {
  id: smallint('id').primaryKey(),
  a3c: varchar('a3c', { length: 3 }).notNull().unique(),
  sign: varchar('sign', { length: 8 }).notNull().unique(),
});

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  businessId: integer('business_id')
    .notNull()
    .references(() => businesses.id),
  firstName: varchar('first_name', { length: 32 }).notNull(),
  lastName: varchar('last_name', { length: 32 }).notNull(),
  email: varchar('email', { length: 64 }).notNull().unique(),
  isActive: boolean('is_active').notNull().default(true),
  defaultCurrency: smallint('default_currency')
    .notNull()
    .references(() => currencies.id),
  locale: varchar('locale', { length: 2 }).notNull().default('en'),
});

export const receipts = pgTable('receipts', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 128 }).notNull(),
  userId: integer('user_id').references(() => users.id).notNull(),
  businessId: integer('business_id').references(() => businesses.id).notNull(),
  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const productTypes = pgTable('product_types', {
  id: smallserial('id').primaryKey(),
  name: varchar('name', { length: 64 }).notNull().unique(),
});

export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  receiptId: integer('receipt_id')
    .notNull()
    .references(() => receipts.id),

  title: varchar('title', { length: 64 }).notNull(),
  description: text('description').notNull(),
  serialNumber: varchar('serial_number', { length: 64 }).unique().notNull(),
  isNew: boolean('is_new').notNull(),
  productTypeId: smallint('type_id')
    .notNull()
    .references(() => productTypes.id),

  warrantyDuration: smallint('warranty_duration').notNull(),
  warrantyStartDate: timestamp('warranty_start_date'),

  createdAt: timestamp('created_at').notNull().defaultNow(),
});

export const productPrices = pgTable('product_prices', {
  id: serial('id').primaryKey(),
  productId: integer('product_id')
    .notNull()
    .references(() => products.id),
  currencyId: smallint('currency_id')
    .notNull()
    .references(() => currencies.id),
  price: decimal('price', { precision: 10, scale: 2 }).notNull(),
}, (table) => [
  unique('product_id_currency_id').on(table.productId, table.currencyId),
]);

export const productPhoto = pgTable('product_photo', {
  id: serial('id').primaryKey(),
  productId: integer('product_id')
    .notNull()
    .references(() => products.id),
  path: varchar('path', { length: 13 }).notNull(),
});
