FROM node:20-alpine
WORKDIR /app

# Copia solo package.json primero (para usar la cache de Docker)
COPY package*.json ./

# Instala dependencias dentro del contenedor
RUN npm install

# Copia el resto del código, pero EXCLUYE node_modules del host
COPY . .

# Exponer puerto (ajústalo si es backend o lambda)
EXPOSE 3000

CMD ["npm", "run", "dev"]
