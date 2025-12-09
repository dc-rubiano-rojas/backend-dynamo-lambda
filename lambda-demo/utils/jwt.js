import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET || "secret-key-dev";

export const signToken = (payload, expiresIn = "1h") => {
    return jwt.sign(payload, SECRET, { expiresIn, algorithm: "HS256" });
};

export function verifyToken(token) {
    try {
        return jwt.verify(token, SECRET);
    } catch {
        return null;
    }
}
