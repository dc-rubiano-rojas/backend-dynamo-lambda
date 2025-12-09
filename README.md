# 🚀 Guía de Configuración y Ejecución
Para iniciar el proyecto de forma completa, el proceso centralizado implica ubicarse en la raíz y ejecutar el archivo **`docker-compose.yml`**. Este archivo se encarga de orquestar el levantamiento de los tres componentes principales de la aplicación: la base de datos **DynamoDB** (en modo local), el **Backend** API y el **Frontend** de la interfaz de usuario. No obstante, la función **Lambda encargada de la autenticación (Auth)** requiere una gestión separada; para su correcta operatividad, es fundamental realizar previamente la configuración adecuada del entorno y los parámetros específicos dentro del **Serverless Framework**.

El Backend se desarrolló implementando una **Arquitectura Hexagonal**, un enfoque que se eligió por sus claros beneficios en escalabilidad, mantenibilidad y testeabilidad. Esta arquitectura permite una estricta separación del Dominio (lógica de negocio) de la Infraestructura (bases de datos y *frameworks*), lo que facilita la evolución futura de la aplicación y el reemplazo de componentes sin afectar la lógica central. Además, se generó un *seed* de datos para poblar la base de datos con información de prueba al iniciar el servicio.

## 🛠️ Dynamo - Backend - Frontend

'''docker compose up --build'''

## 🛠️ Variables de entorno Backend
'''
AWS_REGION=us-east-1
DYNAMO_ENDPOINT=http://dynamodb-local:8000
PORT=4000

JWT_SECRET=secret-key-dev

AWS_ACCESS_KEY_ID=sdfsf
AWS_SECRET_ACCESS_KEY=sdfasd

DYNAMO_PRODUCTS_TABLE=Products
DYNAMO_CARTS_TABLE=Carts
DYNAMO_ORDERS_TABLE=Orders
DYNAMO_USERS_TABLE=Users
NODE_ENV=local
'''
Para el Frontend, se optó por una arquitectura basada en principios de **Domain-Driven Design (DDD)**. Esta se estructuró separando el código por dominios funcionales dentro de un *folder* `modules`, donde se encuentran tanto los componentes de React como los servicios de interacción con el *Backend*. Esta decisión se tomó porque el DDD promueve una **alta cohesión** y **bajo acoplamiento**, modelando la interfaz en torno a los conceptos de negocio. Esto garantiza una mayor claridad, robustez y facilita el *scaling* de la base de código para futuras funcionalidades.

# Variables de entorno Frontend
```
NEXT_PUBLIC_API_URL=http://backend:4000
NEXT_PUBLIC_LAMBDA_API_URL=http://localhost:4001
```

# Luego, Navega al directorio de la lambda cd ./lambda-demo 
# Instalar dependencias
npm i

La gestión de la autenticación se maneja a través de una **función Lambda** que se encarga exclusivamente de las funcionalidades de *Login* y *Register*. Al autenticarse exitosamente, esta Lambda genera un **JSON Web Token (JWT)** firmado con un *seed* o clave secreta. Una vez que se ingresa a la aplicación, el Frontend interactúa con el Backend enviando este mismo *token* en cada solicitud. Esta arquitectura de autenticación fue seleccionada por razones de seguridad clave: **aísla la superficie de ataque del *Backend* principal** al delegar el manejo de credenciales a un servicio separado. Además, garantiza la **integridad y autenticidad** de la sesión del usuario, ya que el *Backend* principal simplemente valida la firma del JWT sin necesidad de almacenar o gestionar directamente las credenciales sensibles.

# Ejecutar la lambda localmente
npx serverless offline

Finalmente abrimos el http://localhost:3000 y registramos nuestro usuario

# backend-dynamo-lambda
# backend-dynamo-lambda
