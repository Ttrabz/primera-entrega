import passport from 'passport';
import User from '../models/user.model.js';
import { generateToken } from '../utils/jwt.js';
import { createHash } from '../utils/bcrypt.js';
import { config } from '../config/config.js';

export const register = async (req, res) => {
  try {
    const { first_name, last_name, email, age, password, role } = req.body;

    if (!first_name || !last_name || !email || !age || !password) {
      return res.status(400).json({ status: 'error', message: 'Faltan datos obligatorios' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ status: 'error', message: 'El email ya está registrado' });
    }

    const newUser = await User.create({
      first_name,
      last_name,
      email,
      age,
      password: createHash(password),
      role: role || 'user',
    });

    const { password: _, ...safeUser } = newUser.toObject();

    return res.status(201).json({ status: 'success', payload: safeUser });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
};

export const login = (req, res, next) => {
  passport.authenticate('login', { session: false }, (err, user, info) => {
    if (err) {
      return res.status(500).json({ status: 'error', message: err.message });
    }
    if (!user) {
      return res.status(401).json({ status: 'error', message: info?.message || 'Credenciales inválidas' });
    }

    const token = generateToken(user);

    res
      .cookie('token', token, {
        httpOnly: true,
        secure: config.nodeEnv === 'production',
        sameSite: 'strict',
        maxAge: 24 * 60 * 60 * 1000,
      })
      .json({ status: 'success', token });
  })(req, res, next);
};

export const current = (req, res, next) => {
  passport.authenticate('current', { session: false }, (err, user, info) => {
    if (err) {
      return res.status(500).json({ status: 'error', message: err.message });
    }
    if (!user) {
      return res.status(401).json({ status: 'error', message: info?.message || 'No autorizado' });
    }
    return res.json({ status: 'success', user });
  })(req, res, next);
};

export const logout = (_req, res) => {
  res.clearCookie('token').json({ status: 'success', message: 'Sesión cerrada' });
};
