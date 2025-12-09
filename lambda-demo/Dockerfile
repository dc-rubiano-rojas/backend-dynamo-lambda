# ✅ Usa Node 18 (estable con Serverless v3)
FROM node:18-alpine

WORKDIR /app

# 🧹 Asegúrate de que no haya Serverless global
RUN npm uninstall -g serverless serverless-offline || true

# 📦 Copia solo dependencias primero
COPY package*.json ./

# 🚀 Instala dependencias locales
RUN npm install --legacy-peer-deps

# 📁 Copia el resto del código
COPY . .

# 🔌 Expón el puerto
EXPOSE 4001

# 🧠 Ejecuta Serverless desde la versión local
CMD ["npx", "serverless", "offline", "--host", "0.0.0.0", "--httpPort", "4001"]
