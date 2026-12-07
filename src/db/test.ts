import { getBusinesses } from './queries/businesses';

async function main() {
  console.log(`Check out businesses: ${process.env.DATABASE_URL}`);

  const businesses = await getBusinesses();

  console.log(businesses);
}

main().catch(console.error);