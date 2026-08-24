# 🔧 App de Mecánicos — Backend

Backend de una plataforma diseñada para conectar clientes que necesitan asistencia vehicular con mecánicos y talleres.

Actualmente, el proyecto se encuentra en la etapa inicial de desarrollo, enfocada en la configuración de la infraestructura, base de datos, usuarios y autenticación.

---

## 📋 Estado del proyecto

### Implementado

- [x] Configuración inicial de NestJS
- [x] TypeScript
- [x] PostgreSQL 16
- [x] PostGIS
- [x] Docker Compose
- [x] TypeORM
- [x] Configuración mediante variables de entorno
- [x] Validación de variables de entorno con Joi
- [x] Entidad de usuarios
- [x] Registro de usuarios
- [x] Validación de datos con `class-validator`
- [x] Hash de contraseñas con `bcrypt`
- [x] Login
- [x] Access Token JWT
- [x] Refresh Token JWT
- [x] `JwtAuthGuard`
- [x] `RolesGuard`
- [x] Decorador `@Roles()`
- [x] Endpoint `/auth/me`
- [x] Configuración de migraciones de TypeORM

### 🚧 Pendiente

- [ ] Módulo de mecánicos
- [ ] Perfiles de talleres
- [ ] Servicios
- [ ] Solicitudes de servicio
- [ ] Geolocalización con PostGIS
- [ ] Reseñas
- [ ] Notificaciones en tiempo real

---

# 🛠️ Tecnologías

- **NestJS** — Framework backend
- **TypeScript** — Lenguaje principal
- **PostgreSQL 16** — Sistema gestor de base de datos
- **PostGIS** — Extensión geoespacial de PostgreSQL
- **TypeORM** — ORM para interacción con la base de datos
- **JWT** — Autenticación mediante tokens
- **Passport** — Integración de estrategias de autenticación
- **bcrypt** — Hash de contraseñas
- **class-validator** — Validación de DTOs
- **Joi** — Validación de variables de entorno
- **Docker** — Contenedores
- **Docker Compose** — Orquestación del entorno local

---

# 📐 Arquitectura

El backend utiliza una arquitectura de **monolito modular** utilizando NestJS.

La aplicación se encuentra organizada por módulos para facilitar el mantenimiento y permitir que cada funcionalidad pueda evolucionar independientemente.

Actualmente se trabaja principalmente con:

```text
src/
├── auth/
├── users/
├── common/
├── database/
├── app.module.ts
├── main.ts
└── env.validation.ts
```

La arquitectura podrá evolucionar posteriormente si el crecimiento del proyecto requiere separar determinados módulos en servicios independientes.

---

# 📂 Estructura del proyecto

```text
App_Mecanicos/
│
├── src/
│   │
│   ├── auth/
│   │   ├── dto/
│   │   │   ├── login.dto/
│   │   │   └── register.dto/
│   │   │
│   │   ├── guards/
│   │   │   ├── jwt-auth/
│   │   │   └── roles.guard/
│   │   │
│   │   ├── strategies/
│   │   │   └── jwt.strategy.ts
│   │   │
│   │   ├── decorators/
│   │   │   └── roles.decorator.ts
│   │   │
│   │   ├── auth.controller.ts
│   │   ├── auth.service.ts
│   │   └── auth.module.ts
│   │
│   ├── users/
│   │   ├── entities/
│   │   │   └── user.entity.ts
│   │   ├── users.service.ts
│   │   └── users.module.ts
│   │
│   ├── common/
│   │   └── enums/
│   │       └── role.enum/
│   │
│   ├── database/
│   │   └── migrations/
│   │
│   ├── app.module.ts
│   ├── main.ts
│   └── env.validation.ts
│
├── docker-compose.yml
├── package.json
├── tsconfig.json
├── .env.example
├── .gitignore
└── README.md
```

---

# 💻 Requisitos

Antes de instalar el proyecto se deben tener instaladas las siguientes herramientas:

- Node.js
- npm
- Git
- Docker
- Docker Compose

No es necesario instalar PostgreSQL directamente en el sistema, ya que la base de datos se ejecuta mediante Docker Compose.

## Verificar instalaciones

```bash
node --version
npm --version
git --version
docker --version
docker compose version
```

---

# 📥 Instalación

Clonar el repositorio:

```bash
git clone https://github.com/SrGines35/App_Mecanicos.git
```

Entrar al proyecto:

```bash
cd App_Mecanicos
```

Instalar las dependencias:

```bash
npm install
```

---

# 🐳 Base de datos con Docker Compose

El proyecto utiliza Docker Compose para ejecutar PostgreSQL junto con PostGIS.

La imagen utilizada es:

```text
postgis/postgis:16-3.4
```

Esto permite que todos los integrantes del equipo trabajen con la misma versión y configuración de PostgreSQL, independientemente del sistema operativo.

La base de datos se ejecuta dentro de un contenedor Docker y **no es necesario instalar PostgreSQL directamente en macOS, Windows o Linux**.

---

## 🚀 Iniciar PostgreSQL

Desde la raíz del proyecto ejecutar:

```bash
docker compose up -d
```

El parámetro `-d` ejecuta los contenedores en segundo plano.

Para comprobar que el contenedor está funcionando:

```bash
docker compose ps
```

Debería aparecer el contenedor con un estado similar a:

```text
Up
```

---

# 🗄️ Configuración de PostgreSQL

El proyecto utiliza el puerto:

```text
5433
```

Se utiliza este puerto para evitar conflictos con instalaciones locales de PostgreSQL que normalmente utilizan:

```text
5432
```

La configuración general de conexión es:

```text
Host: localhost
Port: 5433
Database: app_mecanicos
Username: postgres
Password: <configurada en el entorno>
```

Los valores reales deben definirse mediante variables de entorno.

---

# ⚙️ Variables de entorno

Las credenciales y secretos no deben escribirse directamente en el código.

El repositorio incluye:

```text
.env.example
```

Este archivo sirve como plantilla y **no debe contener credenciales reales**.

Para crear el archivo de desarrollo:

```bash
cp .env.example .env.development
```

Después editar:

```text
.env.development
```

Ejemplo:

```env
NODE_ENV=development

PORT=3000

DB_HOST=localhost
DB_PORT=5433
DB_USERNAME=postgres
DB_PASSWORD=tu_password
DB_DATABASE=app_mecanicos

JWT_ACCESS_SECRET=tu_access_secret
JWT_REFRESH_SECRET=tu_refresh_secret
```

> ⚠️ Los valores mostrados anteriormente son ejemplos. Utiliza secretos diferentes y suficientemente seguros para cada entorno.

---

# 🔐 Seguridad de las variables de entorno

El archivo:

```text
.env.development
```

contiene información sensible y **no debe subirse al repositorio**.

Debe estar incluido en `.gitignore`:

```gitignore
.env
.env.*
!.env.example
```

El archivo:

```text
.env.example
```

sí debe mantenerse versionado para que los integrantes del equipo conozcan qué variables deben configurar.

---

# 🗃️ Migraciones de base de datos

El proyecto utiliza migraciones de TypeORM para controlar los cambios en la estructura de la base de datos.

La configuración utiliza:

```text
synchronize: false
```

Esto significa que TypeORM **no modifica automáticamente la estructura de PostgreSQL**.

Los cambios en la base de datos deben realizarse mediante migraciones versionadas.

---

## Crear una migración

Después de modificar una entidad:

```bash
npm run migration:generate -- src/database/migrations/NombreMigracion
```

Ejemplo:

```bash
npm run migration:generate -- src/database/migrations/InitSchema
```

---

## Ejecutar migraciones

Para aplicar las migraciones pendientes:

```bash
npm run migration:run
```

---

## Revertir una migración

Para revertir la última migración ejecutada:

```bash
npm run migration:revert
```

---

# 🔄 Flujo recomendado para iniciar el proyecto

Cada integrante del equipo puede utilizar el siguiente flujo:

### 1. Clonar el repositorio

```bash
git clone <URL_DEL_REPOSITORIO>
cd App_Mecanicos
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Crear variables de entorno

```bash
cp .env.example .env.development
```

Configurar los valores correspondientes.

### 4. Levantar PostgreSQL + PostGIS

```bash
docker compose up -d
```

### 5. Comprobar el contenedor

```bash
docker compose ps
```

### 6. Ejecutar las migraciones

```bash
npm run migration:run
```

### 7. Iniciar NestJS

```bash
npm run start:dev
```

La API estará disponible en:

```text
http://localhost:3000
```

---

# 🛑 Detener PostgreSQL

Para detener los contenedores:

```bash
docker compose down
```

Esto detiene y elimina los contenedores, pero los datos pueden mantenerse dependiendo de la configuración de los volúmenes.

Para volver a iniciar la base de datos:

```bash
docker compose up -d
```

---

# ⚠️ Eliminar completamente la base de datos

Si se necesita eliminar completamente la base de datos y comenzar desde cero:

```bash
docker compose down -v
```

> ⚠️ **Advertencia:** `-v` elimina los volúmenes de Docker asociados al proyecto. Esto provoca la pérdida de los datos almacenados en PostgreSQL.

Después de eliminar los datos:

```bash
docker compose up -d
```

Y posteriormente:

```bash
npm run migration:run
```

---

# 🔐 Autenticación

La autenticación utiliza:

- JWT
- Passport
- bcrypt
- Access Tokens
- Refresh Tokens
- Guards
- Roles

El flujo de autenticación es:

```text
Registro
   │
   ▼
Hash de contraseña con bcrypt
   │
   ▼
Usuario almacenado en PostgreSQL
   │
   ▼
Login
   │
   ▼
Validación de contraseña
   │
   ▼
Access Token + Refresh Token
   │
   ▼
Endpoint protegido
   │
   ▼
JwtAuthGuard
   │
   ▼
JwtStrategy
   │
   ▼
Usuario autenticado
```

---

# 👤 Registro

## `POST /auth/register`

Permite registrar un nuevo usuario.

### Body

```json
{
  "nombre": "Juan Pérez",
  "correo": "juan@example.com",
  "telefono": "9511234567",
  "password": "Password123"
}
```

La contraseña nunca se almacena directamente.

Se genera un hash utilizando `bcrypt`.

---

# 🔑 Login

## `POST /auth/login`

Permite iniciar sesión con correo y contraseña.

### Body

```json
{
  "correo": "juan@example.com",
  "password": "Password123"
}
```

### Respuesta

La respuesta contiene información del usuario y los tokens de autenticación.

Ejemplo:

```json
{
  "user": {
    "id": "uuid",
    "nombre": "Juan Pérez",
    "correo": "juan@example.com",
    "telefono": "9511234567",
    "role": "cliente",
    "activo": true
  },
  "tokens": {
    "accessToken": "eyJ...",
    "refreshToken": "eyJ..."
  }
}
```

---

# ♻️ Refresh Token

## `POST /auth/refresh`

Permite generar nuevos tokens utilizando un refresh token válido.

### Body

```json
{
  "refreshToken": "eyJ..."
}
```

El Access Token tiene una duración de:

```text
15 minutos
```

El Refresh Token tiene una duración de:

```text
7 días
```

---

# 👤 Usuario autenticado

## `GET /auth/me`

Endpoint protegido mediante `JwtAuthGuard`.

Para acceder es necesario enviar un Access Token válido.

### Header

```http
Authorization: Bearer <access_token>
```

### Ejemplo de respuesta

```json
{
  "id": "uuid",
  "correo": "juan@example.com",
  "role": "cliente"
}
```

Si no se proporciona un token válido:

```text
401 Unauthorized
```

---

# 🛡️ Autenticación y autorización

El proyecto separa:

### Autenticación

Determina quién es el usuario.

Se realiza mediante:

```text
JwtAuthGuard
```

Ejemplo:

```ts
@UseGuards(JwtAuthGuard)
```

### Autorización

Determina qué puede hacer el usuario según su rol.

Se realiza mediante:

```text
RolesGuard
```

y:

```ts
@Roles()
```

Ejemplo:

```ts
@Roles(Role.ADMIN)
@UseGuards(JwtAuthGuard, RolesGuard)
```

---

# 🧪 Pruebas con Postman

Para probar los endpoints de autenticación se puede utilizar Postman.

## 1. Registro

```text
POST http://localhost:3000/auth/register
```

Body → `raw` → `JSON`:

```json
{
  "nombre": "Juan Pérez",
  "correo": "juan@example.com",
  "telefono": "9511234567",
  "password": "Password123"
}
```

---

## 2. Login

```text
POST http://localhost:3000/auth/login
```

Body:

```json
{
  "correo": "juan@example.com",
  "password": "Password123"
}
```

Copiar el:

```text
accessToken
```

---

## 3. Consultar usuario

```text
GET http://localhost:3000/auth/me
```

En Postman:

```text
Authorization
Type: Bearer Token
Token: <accessToken>
```

---

## 4. Refresh

```text
POST http://localhost:3000/auth/refresh
```

Body:

```json
{
  "refreshToken": "<refreshToken>"
}
```

---

# 🔒 Medidas de seguridad implementadas

Actualmente el proyecto utiliza:

- Hash de contraseñas con `bcrypt`.
- JWT para autenticación.
- Access Token con expiración de 15 minutos.
- Refresh Token con expiración de 7 días.
- Secretos JWT mediante variables de entorno.
- `JwtAuthGuard` para proteger endpoints.
- `RolesGuard` para autorización.
- Validación de DTOs con `class-validator`.
- Validación de variables de entorno con Joi.
- `synchronize: false` en TypeORM.
- Migraciones versionadas.
- Credenciales fuera del código fuente.

---

# 🌎 PostGIS

Aunque la funcionalidad geoespacial todavía no está implementada completamente, PostgreSQL utiliza PostGIS para permitir futuras funcionalidades como:

```text
"Mecánicos cerca de mí"
```

La infraestructura está preparada para trabajar posteriormente con datos geográficos y consultas por distancia.

---

# 🚧 Próximas funcionalidades

El desarrollo continuará con los siguientes módulos:

### Mecánicos

- Perfil del mecánico
- Información del taller
- Ubicación
- Disponibilidad

### Servicios

- Catálogo de servicios
- Precios
- Relación entre talleres y servicios

### Solicitudes

- Solicitudes SOS
- Citas programadas
- Estados de solicitudes
- Notificaciones en tiempo real

### Reseñas

- Calificación del servicio
- Comentarios
- Promedio de calificación

### Documentación

- Swagger
- Documentación completa de endpoints

---

# 📌 Notas para el equipo

Para trabajar en el proyecto:

1. No instalar PostgreSQL localmente si se utilizará Docker.
2. Levantar la base de datos con `docker compose up -d`.
3. Cada integrante debe tener su propio `.env.development`.
4. Nunca subir archivos `.env` al repositorio.
5. No utilizar `synchronize: true`.
6. Los cambios de estructura de la base de datos deben realizarse mediante migraciones.
7. Antes de trabajar, mantener actualizado el repositorio.

---

# 👨‍💻 Comandos principales

### Instalar dependencias

```bash
npm install
```

### Iniciar base de datos

```bash
docker compose up -d
```

### Ver contenedores

```bash
docker compose ps
```

### Detener base de datos

```bash
docker compose down
```

### Eliminar base de datos y volúmenes

```bash
docker compose down -v
```

### Ejecutar migraciones

```bash
npm run migration:run
```

### Revertir migración

```bash
npm run migration:revert
```

### Generar migración

```bash
npm run migration:generate -- src/database/migrations/NombreMigracion
```

### Ejecutar servidor en desarrollo

```bash
npm run start:dev
```

---

# 📊 Estado actual

```text
Infraestructura       ████████████████████  100%
Base de datos         ████████████████████  100%
Configuración         ████████████████████  100%
Usuarios              ████████████████████  100%
Autenticación         ████████████████████  100%
Mecánicos             ░░░░░░░░░░░░░░░░░░░░    0%
Servicios             ░░░░░░░░░░░░░░░░░░░░    0%
Solicitudes           ░░░░░░░░░░░░░░░░░░░░    0%
Reseñas               ░░░░░░░░░░░░░░░░░░░░    0%
Swagger               ░░░░░░░░░░░░░░░░░░░░    0%
```

---

# 📄 Licencia

Este proyecto se encuentra en desarrollo y está destinado al uso del equipo de desarrollo del proyecto **App de Mecánicos**.