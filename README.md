# Inventario de tienda (API REST)
- Instalar: `npm ci`
- Ejecutar: `CLAVE_ADMIN=suclave npm start`
- Verificar: `npm run lint`, `npm test`, `npm run carga`
- Docker: `docker build -t inventario . && docker run -p 3000:3000 -e CLAVE_ADMIN=suclave inventario`
- Rutas: GET /health, GET/POST /productos, PUT/DELETE /productos/:id, POST /login
- Limitación: los datos viven en memoria y se pierden al reiniciar.
