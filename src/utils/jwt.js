import jwt from 'jsonwebtoken';
import { config } from '../config/config.js';

export const generateToken = (user) => {
  return jwt.sign(
    {
      id:         user._id,
      first_name: user.first_name,
      last_name:  user.last_name,
      email:      user.email,
      age:        user.age,
      role:       user.role,
    },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );
};

export const verifyToken = (token) => jwt.verify(token, config.jwtSecret);
