const mongoose = require('mongoose');
const config = require('../src/config');
const logger = require('../src/utils/logger');

const { Admin } = require('../src/models/Admin');
const { Customer } = require('../src/models/Customer');
const { Category } = require('../src/models/Category');
const { Product } = require('../src/models/Product');
const { connectDB } = require('../src/config/database');

async function seed() {
  await connectDB();

  logger.info('Seeding data...');

  // Sample Admin (superadmin)
  const superadmin = await Admin.findOne({ username: 'superadmin' });
  if (!superadmin) {
    await Admin.create({
      username: 'superadmin',
      email: 'super@cleanpro.com',
      password: 'Super123!', 
      role: 'superadmin',
      phone: '+1234567890'
    });
    logger.info('Superadmin created');
  }

  // Sample Customer
  const customer = await Customer.findOne({ email: 'customer@test.com' });
  if (!customer) {
    await Customer.create({
      username: 'testcustomer',
      email: 'customer@test.com',
      password: 'Customer123!',
      phone: '+0987654321'
    });
    logger.info('Customer created');
  }

  // Categories
  const categoriesData = [
    { name: 'Cleaning Sprays', description: 'Liquid cleaners' },
    { name: 'Wipes', description: 'Disposable wipes' },
    { name: 'Sponges', description: 'Cleaning sponges' }
  ];

  for (const catData of categoriesData) {
    await Category.findOneAndUpdate(
      { name: catData.name },
      catData,
      { upsert: true, new: true }
    );
  }
  logger.info('Categories seeded');

  // Products
  const productsData = [
    { name: 'Multi-Surface Spray', description: 'Kills 99.9% germs', price: 4.99, category: 'Cleaning Sprays', stock: 100, image: '/uploads/spray1.jpg' },
    { name: 'Kitchen Wipes', description: '100 wipes pack', price: 3.49, category: 'Wipes', stock: 50, image: '/uploads/wipes.jpg' },
    { name: 'Heavy Duty Sponge', description: 'Non-scratch', price: 1.99, category: 'Sponges', stock: 200, image: '/uploads/sponge.jpg' }
  ];

  for (const prodData of productsData) {
    await Product.findOneAndUpdate(
      { name: prodData.name },
      prodData,
      { upsert: true, new: true }
    );
  }
  logger.info('Products seeded');

  logger.info('✅ Seed complete!');
  process.exit(0);
}

seed().catch(err => {
  logger.error('Seed error:', err);
  process.exit(1);
});
