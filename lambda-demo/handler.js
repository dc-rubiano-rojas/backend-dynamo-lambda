import { PutCommand, GetCommand } from "@aws-sdk/lib-dynamodb";
import { ddb } from "./utils/dynamo.js";
import { hashPassword, comparePassword } from "./utils/hash.js";
import { signToken, verifyToken } from "./utils/jwt.js";

/**
 * 📦 Registro de usuario
 */
export const register = async (event) => {
    try {
        const body = event.body ? JSON.parse(event.body) : {};
        const { name, email, password } = body;

        if (!name || !email || !password) {
            return {
                statusCode: 400,
                body: JSON.stringify({ error: "Faltan campos obligatorios" }),
            };
        }

        // Hashear contraseña
        const passwordHash = await hashPassword(password);

        console.log("📦 Registrando usuario:", { email, name });

        // Guardar usuario
        await ddb.send(
            new PutCommand({
                TableName: "Users",
                Item: { email, name, passwordHash },
            })
        );

        // Crear token inmediatamente tras registro
        const token = signToken({ email, name });

        return {
            statusCode: 201,
            body: JSON.stringify({
                message: "Usuario registrado correctamente",
                token,
                user: { name, email },
            }),
        };
    } catch (error) {
        console.error("❌ Error al registrar:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "Error interno del servidor" }),
        };
    }
};

/**
 * 🔑 Login de usuario
 */
export const login = async (event) => {
    try {
        const body = event.body ? JSON.parse(event.body) : {};
        const { email, password } = body;

        if (!email || !password) {
            return {
                statusCode: 400,
                body: JSON.stringify({ error: "Faltan credenciales" }),
            };
        }

        // Buscar usuario
        const res = await ddb.send(
            new GetCommand({
                TableName: "Users",
                Key: { email },
            })
        );

        const user = res.Item;
        if (!user) {
            return {
                statusCode: 401,
                body: JSON.stringify({ error: "Usuario no existe" }),
            };
        }

        // Validar contraseña
        const valid = await comparePassword(password, user.passwordHash);
        if (!valid) {
            return {
                statusCode: 401,
                body: JSON.stringify({ error: "Contraseña inválida" }),
            };
        }

        // Crear token JWT (por ejemplo, expira en 1h)
        const token = signToken({ email: user.email, name: user.name }, "1h");
        
        console.log('🔑 SECRET usado para firmar:', process.env.JWT_SECRET || "secret-key-dev");
        console.log('🪶 TOKEN generado:', signToken({ emai: user.email, name: user.name }, '1h'));


        console.log(`✅ Login exitoso para ${email}`);

        return {
            statusCode: 200,
            body: JSON.stringify({
                message: "Inicio de sesión exitoso",
                token,
                user: { email: user.email, name: user.name },
            }),
        };
    } catch (error) {
        console.error("❌ Error en login:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "Error interno del servidor" }),
        };
    }
};

/**
 * 🧩 Ruta protegida
 */
export const protectedRoute = async (event) => {
    try {
        const auth = event.headers.Authorization || event.headers.authorization;
        const token = auth?.replace("Bearer ", "");

        if (!token) {
            return { statusCode: 401, body: JSON.stringify({ error: "Falta token" }) };
        }

        const decoded = verifyToken(token);
        if (!decoded) {
            return {
                statusCode: 401,
                body: JSON.stringify({ error: "Token inválido o expirado" }),
            };
        }

        return {
            statusCode: 200,
            body: JSON.stringify({
                message: "Ruta protegida accedida correctamente",
                user: decoded,
            }),
        };
    } catch (error) {
        console.error("❌ Error en ruta protegida:", error);
        return {
            statusCode: 500,
            body: JSON.stringify({ error: "Error interno del servidor" }),
        };
    }
};
