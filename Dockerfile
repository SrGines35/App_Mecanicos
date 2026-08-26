# ==========================================
# ETAPA 1: COMPILACIÓN
# ==========================================
FROM node:22-alpine AS builder

WORKDIR /app

# Instalar pnpm
RUN npm install -g pnpm@11.24.0

# Copiar archivos de dependencias
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Instalar dependencias
RUN pnpm install --frozen-lockfile

# Copiar código fuente
COPY . .

# Compilar NestJS
RUN pnpm run build


# ==========================================
# ETAPA 2: PRODUCCIÓN
# ==========================================
FROM node:22-alpine AS production

WORKDIR /app

# Instalar pnpm
RUN npm install -g pnpm@11.24.0

# Copiar archivos de dependencias
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Instalar únicamente dependencias de producción
RUN pnpm install --prod --frozen-lockfile

# Copiar aplicación compilada
COPY --from=builder /app/dist ./dist

# Puerto de NestJS
EXPOSE 3000

# Iniciar NestJS
CMD ["node", "dist/main.js"]