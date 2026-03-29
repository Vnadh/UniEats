require('../backend/node_modules/dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const MENU_PRICE_MAP = {
  'Classic Burger': 89,
  'Crispy Fries': 49,
  'Paneer Wrap': 79,
  'Cold Coffee': 59,
  'Masala Dosa': 69,
  'Veg Fried Rice': 89,
  'Mango Lassi': 49,
  'Chole Bhature': 89,
  'Chicken Sandwich': 95,
  'Pepperoni Pizza Slice': 69,
  'Chocolate Shake': 59,
  'Cheese Pasta': 99,
};

function normalizePrice(price) {
  if (price <= 99) return Number(price.toFixed(2));
  return Math.min(99, Math.max(39, Math.round(price * 0.4)));
}

async function main() {
  console.log('Reducing prices to under INR 100...');

  const menuItems = await prisma.menuItem.findMany({
    select: { id: true, name: true, price: true },
  });

  const menuPriceById = new Map();

  for (const item of menuItems) {
    const nextPrice = MENU_PRICE_MAP[item.name] ?? normalizePrice(item.price);
    menuPriceById.set(item.id, nextPrice);

    await prisma.menuItem.update({
      where: { id: item.id },
      data: { price: nextPrice },
    });
  }

  const orderItems = await prisma.orderItem.findMany({
    select: { id: true, orderId: true, menuItemId: true, quantity: true, price: true },
  });

  const orderTotals = new Map();

  for (const item of orderItems) {
    const nextPrice = menuPriceById.get(item.menuItemId) ?? normalizePrice(item.price);

    await prisma.orderItem.update({
      where: { id: item.id },
      data: { price: nextPrice },
    });

    const runningTotal = orderTotals.get(item.orderId) ?? 0;
    orderTotals.set(item.orderId, runningTotal + nextPrice * item.quantity);
  }

  for (const [orderId, totalAmount] of orderTotals.entries()) {
    await prisma.order.update({
      where: { id: orderId },
      data: { totalAmount: Number(totalAmount.toFixed(2)) },
    });

    const payment = await prisma.payment.findUnique({
      where: { orderId },
      select: { id: true },
    });

    if (payment) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { amount: Number(totalAmount.toFixed(2)) },
      });
    }
  }

  console.log(
    `Done. Updated ${menuItems.length} menu items, ${orderItems.length} order items, and ${orderTotals.size} orders.`
  );
}

main()
  .catch((error) => {
    console.error('Price reduction failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
