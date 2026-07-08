import * as jose from "jose";
import { env } from "./env";

const JWT_ALG = "HS256";
const SECRET = () => new TextEncoder().encode(env.jwtSecret);

export async function signToken(payload: Record<string, unknown>, expiresIn = "7d"): Promise<string> {
  return new jose.SignJWT(payload as jose.JWTPayload)
    .setProtectedHeader({ alg: JWT_ALG })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(SECRET());
}

export async function verifyToken<T>(token: string): Promise<T | null> {
  try {
    const { payload } = await jose.jwtVerify(token, SECRET(), {
      algorithms: [JWT_ALG],
      clockTolerance: 60,
    });
    return payload as T;
  } catch {
    return null;
  }
}

export interface CustomAuthPayload {
  userId: number;
  email?: string;
  phone?: string;
  role: string;
  type: "custom";
}
