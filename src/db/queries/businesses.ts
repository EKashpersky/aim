import { db } from '../index';
import { businesses } from '../schema';



export async function createBusiness(name: string) {
  return await db.insert(businesses).values({ name }).returning();
}

export async function getBusinesses() {
  return await db.select().from(businesses);
}