import { crearApp } from './app.js';

const { CLAVE_ADMIN, PORT = 3000 } = process.env;
if (!CLAVE_ADMIN) throw new Error('Falta la variable CLAVE_ADMIN');
crearApp({ clave: CLAVE_ADMIN }).listen(PORT);
