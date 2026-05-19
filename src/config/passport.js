import passport from 'passport';
import { Strategy as LocalStrategy } from 'passport-local';
import { Strategy as JwtStrategy } from 'passport-jwt';
import User from '../models/user.model.js';
import { createHash, isValidPassword } from '../utils/bcrypt.js';
import { config } from './config.js';

const cookieExtractor = (req) => {
  let token = null;
  if (req && req.cookies) {
    token = req.cookies['token'];
  }
  return token;
};

export const initializePassport = () => {

  //REGISTER 
  passport.use('register', new LocalStrategy(
    { passReqToCallback: true, usernameField: 'email' },
    async (req, username, password, done) => {
      try {
        const { first_name, last_name, email, age, role } = req.body;

        const exists = await User.findOne({ email });
        if (exists) {
          return done(null, false, { message: 'El email ya está registrado' });
        }

        const newUser = await User.create({
          first_name,
          last_name,
          email,
          age,
          password: createHash(password),
          role: role || 'user',
        });

        return done(null, newUser);
      } catch (err) {
        return done(err);
      }
    }
  ));

  //LOGIN 
  passport.use('login', new LocalStrategy(
    { usernameField: 'email' },
    async (email, password, done) => {
      try {
        const user = await User.findOne({ email });
        if (!user) {
          return done(null, false, { message: 'Usuario no encontrado' });
        }

        if (!isValidPassword(user, password)) {
          return done(null, false, { message: 'Error de autenticación' });
        }

        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  ));

  passport.use('current', new JwtStrategy(
    {
      jwtFromRequest: cookieExtractor,
      secretOrKey: config.jwtSecret,
    },
    async (jwt_payload, done) => {
      try {
        const user = await User.findById(jwt_payload.id).select('-password');
        if (!user) {
          return done(null, false, { message: 'Usuario no encontrado' });
        }
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    }
  ));

  passport.serializeUser((user, done) => {
    done(null, user._id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
      const user = await User.findById(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });
};
