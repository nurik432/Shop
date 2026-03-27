'use strict';

/**
 * Seed script — populates Strapi with sample categories and products.
 *
 * Usage:
 *   1. Start Strapi: npm run develop
 *   2. In another terminal: node seed/seed.js
 *
 * Or use it as a bootstrap function in src/index.js
 */

const categories = [
  { name: 'Фрукты и овощи', slug: 'fruits-vegetables' },
  { name: 'Молочные продукты', slug: 'dairy' },
  { name: 'Напитки', slug: 'drinks' },
  { name: 'Снеки и сладости', slug: 'snacks' },
  { name: 'Хлеб и выпечка', slug: 'bakery' },
  { name: 'Мясо и рыба', slug: 'meat-fish' },
];

const products = [
  // Фрукты и овощи
  { name: 'Бананы', description: 'Свежие бананы, 1 кг', price: 89.90, stock: 150, categorySlug: 'fruits-vegetables' },
  { name: 'Яблоки Голден', description: 'Сладкие яблоки, 1 кг', price: 129.90, stock: 100, categorySlug: 'fruits-vegetables' },
  { name: 'Авокадо', description: 'Спелое авокадо, 1 шт', price: 159.90, stock: 50, categorySlug: 'fruits-vegetables' },
  // Молочные продукты
  { name: 'Молоко 3.2%', description: 'Молоко пастеризованное, 1 л', price: 79.90, stock: 200, categorySlug: 'dairy' },
  { name: 'Йогурт натуральный', description: 'Греческий йогурт, 250 г', price: 69.90, stock: 120, categorySlug: 'dairy' },
  { name: 'Сыр Гауда', description: 'Сыр нарезка, 200 г', price: 249.90, stock: 80, categorySlug: 'dairy' },
  // Напитки
  { name: 'Вода Святой Источник', description: 'Негазированная, 1.5 л', price: 49.90, stock: 300, categorySlug: 'drinks' },
  { name: 'Сок апельсиновый', description: '100% сок, 1 л', price: 119.90, stock: 100, categorySlug: 'drinks' },
  { name: 'Кофе латте', description: 'Холодный кофе, 250 мл', price: 139.90, stock: 60, categorySlug: 'drinks' },
  // Снеки
  { name: 'Чипсы Lay\'s', description: 'Классические, 150 г', price: 109.90, stock: 200, categorySlug: 'snacks' },
  { name: 'Шоколад Milka', description: 'Молочный, 100 г', price: 129.90, stock: 150, categorySlug: 'snacks' },
  // Хлеб и выпечка
  { name: 'Багет французский', description: 'Свежий багет, 1 шт', price: 59.90, stock: 50, categorySlug: 'bakery' },
  // Мясо и рыба
  { name: 'Филе куриное', description: 'Охлаждённое, 500 г', price: 219.90, stock: 80, categorySlug: 'meat-fish' },
  { name: 'Сёмга слабосолёная', description: 'Нарезка, 150 г', price: 399.90, stock: 40, categorySlug: 'meat-fish' },
];

/**
 * This can be run as a standalone script with fetch,
 * or pasted into Strapi bootstrap function.
 *
 * Standalone usage (requires Strapi running + API token):
 */
const STRAPI_URL = 'http://localhost:1337';
const API_TOKEN = process.env.STRAPI_API_TOKEN || '';

async function seed() {
  const headers = {
    'Content-Type': 'application/json',
    ...(API_TOKEN ? { Authorization: `Bearer ${API_TOKEN}` } : {}),
  };

  console.log('🌱 Seeding categories...');

  const categoryMap = {};

  for (const cat of categories) {
    try {
      const res = await fetch(`${STRAPI_URL}/api/categories`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ data: cat }),
      });
      const json = await res.json();
      if (json.data) {
        categoryMap[cat.slug] = json.data.documentId || json.data.id;
        console.log(`  ✅ ${cat.name}`);
      } else {
        console.log(`  ⚠️ ${cat.name}: ${JSON.stringify(json.error?.message || json)}`);
      }
    } catch (err) {
      console.error(`  ❌ ${cat.name}: ${err.message}`);
    }
  }

  console.log('\n🌱 Seeding products...');

  for (const prod of products) {
    const categoryId = categoryMap[prod.categorySlug];
    const productData = {
      name: prod.name,
      description: prod.description,
      price: prod.price,
      stock: prod.stock,
      ...(categoryId ? { category: categoryId } : {}),
    };

    try {
      const res = await fetch(`${STRAPI_URL}/api/products`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ data: productData }),
      });
      const json = await res.json();
      if (json.data) {
        console.log(`  ✅ ${prod.name} — ${prod.price}₽`);
      } else {
        console.log(`  ⚠️ ${prod.name}: ${JSON.stringify(json.error?.message || json)}`);
      }
    } catch (err) {
      console.error(`  ❌ ${prod.name}: ${err.message}`);
    }
  }

  console.log('\n✨ Seeding complete!');
}

seed().catch(console.error);
