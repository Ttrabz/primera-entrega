import express from 'express';
import cookieParser from 'cookie-parser';
import passport from 'passport';
import { config } from './config/config.js';
import { connectDB } from './config/database.js';
import { initializePassport } from './config/passport.js';
import router from './routes/index.js';

const app = express();

//Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

//Passport
initializePassport();
app.use(passport.initialize());

//Rutas
app.use('/api', router);

//error
app.use((_req, res) => {
  res.status(404).json({ status: 'error', message: 'Ruta no encontrada' });
});

//Servidor
connectDB()
  .then(() => {
    app.listen(config.port, () => {
      console.log(`Server escuchando en http://localhost:${config.port}`);
    });
  })
  .catch((err) => {
    console.error('No se pudo conectar a MongoDB:', err.message);
    process.exit(1);
  });

export default app;
