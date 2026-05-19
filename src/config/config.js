import 'dotenv/config';

export const config = {
  port: process.env.PORT || 8080,
  jwtSecret: process.env.JWT_SECRET || 'super-secret-key-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '24h',
  mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/primera-entrega',
  nodeEnv: process.env.NODE_ENV || 'development',
};
