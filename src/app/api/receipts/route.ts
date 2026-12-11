import { NextResponse } from 'next/server';

import { getReceipts } from '@db/queries/receipts';



export async function GET() {
  return getReceipts().then(data => {
    return NextResponse.json(data);
  }).catch(error => {
    return NextResponse.json({ error: error.message }, { status: 500 });
  });
}