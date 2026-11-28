const { PrismaClient } = require('@prisma/client');
const path = require('path');

const dbs = [
  'file:' + path.resolve('prisma/dev.db'),
  'file:' + path.resolve('dev.db'),
];

async function run() {
  for (const dbUrl of dbs) {
    const p = new PrismaClient({ datasources: { db: { url: dbUrl } } });
    const result = await p.product.updateMany({
      where: { slug: { in: ['maternal-radiance-azure-backcarry', 'maternal-devotion-emerald-mosaic'] } },
      data: { price: 55000000 }, // ₦550,000 NGN
    });
    console.log(`[OK] Updated ${result.count} products to ₦550,000 in ${dbUrl}`);
    await p.$disconnect();
  }
}

run().catch(err => { console.error(err); process.exit(1); });
