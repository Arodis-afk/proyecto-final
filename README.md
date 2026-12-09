# Tienda en línea con panel de administración

Proyecto final de Programación Web (Full Stack), docente Luis Soto.

Aplicación web de una tienda en línea. Los clientes se registran, ven el catálogo con fotos, arman un carrito y hacen pedidos. El administrador gestiona los productos (con foto) y cambia el estado de los pedidos desde un panel.

**Tecnologías:** Node.js, Express, MongoDB con Mongoose (arquitectura MVC), JWT, bcryptjs, cors, multer. Frontend en HTML, CSS y JavaScript puro.

**Repositorio:** https://github.com/Arodis-afk/proyecto-final

## Integrantes y división del trabajo

| # | Integrante | Matrícula | Área |
|---|------------|-----------|------|
| 1 | Arodis Manuel Abreu Sanchez | 2025-0982 | Autenticación y usuarios: modelo Usuario, registro, login, JWT, roles, middlewares y pantallas de registro e inicio de sesión |
| 2 | Moises Cabrera Flores | 2025-0983 | Productos y catálogo: modelo Producto, CRUD, foto con multer, búsqueda y filtro, pantallas de catálogo y detalle |
| 3 | Stevens David Ricardo | 2025-0059 | Carrito y pedidos: modelo Pedido, creación de pedidos, stock, historial, pantallas de carrito y mis pedidos |
| 4 | Ranfy Alejandro Reyes Moreno | 2025-0994 | Panel de administración y documentación: admin.html, script de siembra (seed), README e informe |

## Requisitos

- [Node.js](https://nodejs.org) instalado
- MongoDB local o una cuenta de [MongoDB Atlas](https://www.mongodb.com/atlas)
- VS Code con la extensión **Live Server** (para abrir el frontend)

## Instalación y ejecución

1. Entrar a la carpeta del backend e instalar las dependencias:

   ```
   cd backend
   npm install
   ```

2. Crear un archivo llamado `.env` dentro de `backend` (se puede copiar de `.env.example`) con estas variables:

   ```
   MONGODB_URI=
   PORT=3000
   JWT_SECRET=
   ```

   | Variable | Para qué sirve |
   |----------|----------------|
   | `MONGODB_URI` | Cadena de conexión a MongoDB, usando una base llamada `tienda_final` |
   | `PORT` | Puerto del servidor (3000) |
   | `JWT_SECRET` | Frase larga inventada, usada para firmar los tokens |

3. Cargar los datos de prueba (productos con foto, un administrador y un cliente):

   ```
   npm run seed
   ```

4. Iniciar el servidor:

   ```
   npm run dev
   ```

   Debe aparecer el mensaje **"Conectado exitosamente a MongoDB"**. El servidor queda en `http://localhost:3000`.

5. Abrir el frontend: en VS Code, clic derecho sobre `frontend/index.html` y elegir **Open with Live Server**.

## Credenciales de prueba

| Rol | Correo | Contraseña |
|-----|--------|------------|
| Administrador | admin@tienda.com | admin123 |
| Cliente | cliente@tienda.com | cliente123 |

El script `npm run seed` borra productos, usuarios y pedidos antes de crear los datos, así que se puede ejecutar varias veces sin duplicar nada.

## Endpoints de la API

| Método | Ruta | Acción | Acceso |
|--------|------|--------|--------|
| POST | /auth/registro | Registrar un cliente | Público |
| POST | /auth/login | Iniciar sesión (devuelve el token) | Público |
| GET | /productos | Listar con búsqueda y filtro por categoría (`?buscar=mouse&categoria=accesorios`) | Público |
| GET | /productos/:id | Detalle de un producto | Público |
| POST | /productos | Crear un producto con foto | Admin |
| PUT | /productos/:id | Actualizar un producto | Admin |
| DELETE | /productos/:id | Eliminar un producto | Admin |
| POST | /pedidos | Crear un pedido desde el carrito | Cliente |
| GET | /pedidos/mis-pedidos | Historial de pedidos del cliente | Cliente |
| GET | /pedidos | Listar todos los pedidos | Admin |
| PUT | /pedidos/:id/estado | Cambiar el estado de un pedido | Admin |

Las rutas protegidas responden **401** si no hay token y **403** si el rol no corresponde.

## Estructura del proyecto

```
proyecto-final/
├── README.md
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── app.js
│   ├── models/
│   ├── controllers/
│   ├── routes/
│   ├── middlewares/
│   ├── seed.js
│   └── uploads/        fotos de los productos
└── frontend/
    ├── index.html
    ├── css/
    └── js/
```