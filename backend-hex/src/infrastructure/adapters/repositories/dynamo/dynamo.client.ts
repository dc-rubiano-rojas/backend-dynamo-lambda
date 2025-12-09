import * as dotenv from 'dotenv';
dotenv.config();

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient } from '@aws-sdk/lib-dynamodb';

// ================================================================
// 🧾 Log de diagnóstico inicial para confirmar variables del entorno
// ================================================================
console.log('🧾 DYNAMO ENV CONFIG:', {
  region: process.env.AWS_REGION,
  endpoint: process.env.DYNAMO_ENDPOINT,
  products: process.env.DYNAMO_PRODUCTS_TABLE,
  carts: process.env.DYNAMO_CARTS_TABLE,
  orders: process.env.DYNAMO_ORDERS_TABLE,
  users: process.env.DYNAMO_USERS_TABLE,
});

// ================================================================
// ⚙️ Configuración del endpoint y detección del entorno
// ================================================================
const endpoint = process.env.DYNAMO_ENDPOINT ?? 'http://dynamodb-local:8000';

// Detectar modo local (Docker o localhost)
const isLocal =
  endpoint.includes('localhost') ||
  endpoint.includes('host.docker.internal') ||
  process.env.NODE_ENV === 'local' ||
  process.env.NODE_ENV === 'development';

// ================================================================
// 🧱 Crear el cliente DynamoDB base
// ================================================================
const client = new DynamoDBClient({
  region: process.env.AWS_REGION ?? 'us-east-1',
  ...(isLocal
    ? {
        // ✅ Configuración para DynamoDB Local (Docker)
        endpoint,
        credentials: {
          accessKeyId: 'fakeMyKeyId', // Credenciales ficticias necesarias para local
          secretAccessKey: 'fakeSecretAccessKey',
        },
      }
    : {
        // ✅ Configuración para AWS real (producción)
        credentials: {
          accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
          secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
        },
      }),
});

// ================================================================
// 📄 Crear cliente de documentos de alto nivel
// ================================================================
export const ddbDocClient = DynamoDBDocumentClient.from(client);

// ================================================================
// 🟢 Log final para confirmar conexión activa y modo operativo
// ================================================================
(async () => {
  console.log('✅ DynamoDB Client initialized with:');
  console.log(`   ➤ Region:   ${process.env.AWS_REGION ?? 'us-east-1'}`);
  console.log(`   ➤ Endpoint: ${endpoint}`);
  console.log(`   ➤ Mode:     ${isLocal ? 'LOCAL (Docker)' : 'AWS Cloud'}`);
})();
