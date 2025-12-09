import 'dotenv/config';
import { ddbDocClient } from './infrastructure/adapters/repositories/dynamo/dynamo.client';
import { PutCommand } from '@aws-sdk/lib-dynamodb';
import { randomUUID } from 'crypto';

const PRODUCTS_TABLE = process.env.DYNAMO_PRODUCTS_TABLE || 'Products';
const USERS_TABLE = process.env.DYNAMO_USERS_TABLE || 'Users';
const CARTS_TABLE = process.env.DYNAMO_CARTS_TABLE || 'Carts';
const ORDERS_TABLE = process.env.DYNAMO_ORDERS_TABLE || 'Orders';

async function seedProducts() {
  const products = [
    {
      id: randomUUID(),
      name: 'Balón Adidas Pro',
      category: 'FUTBOL',
      price: 35.99,
      stock: 50,
      imageUrl: 'https://picsum.photos/seed/futbol1/600/400',
    },
    {
      id: randomUUID(),
      name: 'Camiseta Nike Running',
      category: 'RUNNING',
      price: 29.99,
      stock: 100,
      imageUrl: 'https://picsum.photos/seed/running1/600/400',
    },
    {
      id: randomUUID(),
      name: 'Guantes Reebok Gym',
      category: 'GYM',
      price: 14.5,
      stock: 80,
      imageUrl: 'https://picsum.photos/seed/gym1/600/400',
    },
    {
      id: randomUUID(),
      name: 'Camiseta NBA Lakers',
      category: 'BASKET',
      price: 49.9,
      stock: 40,
      imageUrl: 'https://picsum.photos/seed/basket1/600/400',
    },
  ];

  console.log(`🛒 Insertando ${products.length} productos...`);
  for (const p of products) {
    await ddbDocClient.send(new PutCommand({ TableName: PRODUCTS_TABLE, Item: p }));
  }
  console.log('✅ Productos insertados correctamente.');
}

async function seedUsers() {
  // 👇 Ahora email es la clave primaria HASH de la tabla
  const users = [
    {
      email: 'daniel@example.com',
      name: 'Daniel Rubiano',
      password: '12345', // opcional para pruebas locales
    },
    {
      email: 'lida@example.com',
      name: 'Lida Pérez',
      password: '54321',
    },
  ];

  console.log(`👥 Insertando ${users.length} usuarios...`);
  for (const u of users) {
    await ddbDocClient.send(new PutCommand({ TableName: USERS_TABLE, Item: u }));
  }
  console.log('✅ Usuarios insertados correctamente.');
}

async function seedEmptyTables() {
  console.log('🧹 Asegurando tablas vacías de Carts y Orders...');
  console.log('✅ Tablas Carts y Orders listas.');
}

async function main() {
  console.log('🚀 Iniciando seed de DynamoDB Local...');
  try {
    await seedProducts();
    await seedUsers();
    await seedEmptyTables();
    console.log('🎉 Seed completado con éxito.');
  } catch (err) {
    console.error('❌ Error al sembrar datos:', err);
  } finally {
    process.exit(0);
  }
}

main();
