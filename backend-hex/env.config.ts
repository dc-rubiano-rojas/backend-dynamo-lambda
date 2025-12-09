import { registerAs } from '@nestjs/config';

export default registerAs('env', () => ({
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT ?? 587),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.MAIL_FROM ?? 'no-reply@tienda.com',
  },
  minio: {
    endpoint: process.env.MINIO_ENDPOINT,
    port: Number(process.env.MINIO_PORT ?? 9000),
    useSSL: process.env.MINIO_USE_SSL === 'true',
    accessKey: process.env.MINIO_ACCESS_KEY,
    secretKey: process.env.MINIO_SECRET_KEY,
    bucket: process.env.MINIO_BUCKET ?? 'images',
  },
  dynamo: {
    region: process.env.AWS_REGION,
    endpoint: process.env.DYNAMO_ENDPOINT,
    productsTable: process.env.DYNAMO_PRODUCTS_TABLE,
    cartsTable: process.env.DYNAMO_CARTS_TABLE,
    ordersTable: process.env.DYNAMO_ORDERS_TABLE,
    usersTable: process.env.DYNAMO_USERS_TABLE,
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
}));
