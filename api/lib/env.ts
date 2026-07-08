import "dotenv/config";

export const env = {
  isProduction: process.env.NODE_ENV === "production",
  jwtSecret: process.env.JWT_SECRET || "fallback_secret",
};
