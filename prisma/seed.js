require('../backend/node_modules/dotenv').config({ path: require('path').resolve(__dirname, '../.env') });

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('../backend/node_modules/bcrypt');

const prisma = new PrismaClient();

const users = [
  {
    email: 'student@unieats.com',
    password: 'student123',
    name: 'Student User',
    role: 'STUDENT',
    phone: '+1234567890',
  },
  {
    email: 'owner@unieats.com',
    password: 'owner123',
    name: 'Restaurant Owner',
    role: 'OWNER',
    phone: '+0987654321',
  },
  {
    email: 'alex.student@unieats.com',
    password: 'alex123',
    name: 'Alex Johnson',
    role: 'STUDENT',
    phone: '+1111111111',
  },
  {
    email: 'priya.student@unieats.com',
    password: 'priya123',
    name: 'Priya Sharma',
    role: 'STUDENT',
    phone: '+2222222222',
  },
  {
    email: 'sam.student@unieats.com',
    password: 'sam12345',
    name: 'Sam Wilson',
    role: 'STUDENT',
    phone: '+3333333333',
  },
  {
    email: 'owner2@unieats.com',
    password: 'owner234',
    name: 'Campus Bites',
    role: 'OWNER',
    phone: '+4444444444',
  },
  {
    email: 'owner3@unieats.com',
    password: 'owner345',
    name: 'Midnight Meals',
    role: 'OWNER',
    phone: '+5555555555',
  },
];

const menuItemsByOwner = {
  'owner@unieats.com': [
    {
      name: 'Classic Burger',
      description: 'Juicy burger with lettuce, tomato, cheese, and house sauce.',
      price: 89,
      category: 'Fast Food',
      imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=900&q=80',
    },
    {
      name: 'Crispy Fries',
      description: 'Golden fries with peri peri seasoning.',
      price: 49,
      category: 'Sides',
      imageUrl: 'https://images.unsplash.com/photo-1576107232684-1279f390859f?auto=format&fit=crop&w=900&q=80',
    },
    {
      name: 'Paneer Wrap',
      description: 'Grilled paneer wrap with crunchy veggies and mint mayo.',
      price: 79,
      category: 'Wraps',
      imageUrl: 'https://images.unsplash.com/photo-1530469912745-a215c6b256ea?auto=format&fit=crop&w=900&q=80',
    },
    {
      name: 'Cold Coffee',
      description: 'Chilled creamy coffee topped with chocolate drizzle.',
      price: 59,
      category: 'Beverages',
      imageUrl: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=900&q=80',
    },
  ],
  'owner2@unieats.com': [
    {
      name: 'Masala Dosa',
      description: 'Crispy dosa filled with spiced potato masala and served with chutneys.',
      price: 69,
      category: 'South Indian',
      imageUrl: 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=80',
    },
    {
      name: 'Veg Fried Rice',
      description: 'Wok-tossed rice with fresh vegetables and soy seasoning.',
      price: 89,
      category: 'Main Course',
      imageUrl: 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?auto=format&fit=crop&w=900&q=80',
    },
    {
      name: 'Mango Lassi',
      description: 'Refreshing yogurt-based mango drink.',
      price: 49,
      category: 'Beverages',
      imageUrl: 'https://images.unsplash.com/photo-1626200419199-391ae4be7a41?auto=format&fit=crop&w=900&q=80',
    },
    {
      name: 'Chole Bhature',
      description: 'Fluffy bhature served with spicy chole and onions.',
      price: 89,
      category: 'North Indian',
      imageUrl: 'https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?auto=format&fit=crop&w=900&q=80',
    },
  ],
  'owner3@unieats.com': [
    {
      name: 'Chicken Sandwich',
      description: 'Toasted sandwich loaded with grilled chicken and cheese.',
      price: 95,
      category: 'Sandwiches',
      imageUrl: 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?auto=format&fit=crop&w=900&q=80',
    },
    {
      name: 'Pepperoni Pizza Slice',
      description: 'Hot pizza slice with pepperoni and mozzarella.',
      price: 69,
      category: 'Pizza',
      imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=900&q=80',
    },
    {
      name: 'Chocolate Shake',
      description: 'Rich chocolate milkshake topped with whipped cream.',
      price: 59,
      category: 'Beverages',
      imageUrl: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?auto=format&fit=crop&w=900&q=80',
    },
    {
      name: 'Cheese Pasta',
      description: 'Creamy pasta finished with herbs and parmesan.',
      price: 99,
      category: 'Pasta',
      imageUrl: 'https://images.unsplash.com/photo-1621996346565-e3dbc646d9a9?auto=format&fit=crop&w=900&q=80',
    },
  ],
};

async function upsertUser(user) {
  const hashedPassword = await bcrypt.hash(user.password, 10);
  return prisma.user.upsert({
    where: { email: user.email },
    update: {
      name: user.name,
      phone: user.phone,
      role: user.role,
      password: hashedPassword,
    },
    create: {
      email: user.email,
      password: hashedPassword,
      name: user.name,
      role: user.role,
      phone: user.phone,
    },
  });
}

async function upsertMenuItem(ownerId, item) {
  const existing = await prisma.menuItem.findFirst({
    where: {
      ownerId,
      name: item.name,
    },
  });

  if (existing) {
    return prisma.menuItem.update({
      where: { id: existing.id },
      data: {
        description: item.description,
        price: item.price,
        category: item.category,
        imageUrl: item.imageUrl,
        available: true,
      },
    });
  }

  return prisma.menuItem.create({
    data: {
      ...item,
      ownerId,
      available: true,
    },
  });
}

async function main() {
  console.log('Seeding users...');
  const createdUsers = [];
  for (const user of users) {
    createdUsers.push(await upsertUser(user));
  }

  const ownerMap = new Map(createdUsers.map((user) => [user.email, user]));

  console.log('Seeding menu items...');
  let totalMenuItems = 0;
  for (const [ownerEmail, items] of Object.entries(menuItemsByOwner)) {
    const owner = ownerMap.get(ownerEmail);
    if (!owner) continue;

    for (const item of items) {
      await upsertMenuItem(owner.id, item);
      totalMenuItems += 1;
    }
  }

  console.log(`Done. Seeded ${createdUsers.length} users and ${totalMenuItems} menu items.`);
  console.log('Demo users:');
  for (const user of users) {
    console.log(`- ${user.role}: ${user.email} / ${user.password}`);
  }
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
