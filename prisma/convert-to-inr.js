require('../backend/node_modules/dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();
const RATE = Number(process.env.USD_TO_INR_RATE || 83);

function convert(value) {
  return Number((value * RATE).toFixed(2));
}

async function main() {
  console.log(`Converting stored monetary values to INR using rate ${RATE}...`);

  const menuItems = await prisma.menuItem.findMany({
    select: { id: true, price: true },
  });

  for (const item of menuItems) {
    await prisma.menuItem.update({
      where: { id: item.id },
      data: { price: convert(item.price) },
    });
  }

  const orderItems = await prisma.orderItem.findMany({
    select: { id: true, price: true },
  });

  for (const item of orderItems) {
    await prisma.orderItem.update({
      where: { id: item.id },
      data: { price: convert(item.price) },
    });
  }

  const orders = await prisma.order.findMany({
    select: { id: true, totalAmount: true },
  });

  for (const order of orders) {
    await prisma.order.update({
      where: { id: order.id },
      data: { totalAmount: convert(order.totalAmount) },
    });
  }

  const payments = await prisma.payment.findMany({
    select: { id: true, amount: true },
  });

  for (const payment of payments) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { amount: convert(payment.amount) },
    });
  }

  console.log(
    `Done. Updated ${menuItems.length} menu items, ${orderItems.length} order items, ${orders.length} orders, and ${payments.length} payments.`
  );
}

main()
  .catch((error) => {
    console.error('Conversion failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
