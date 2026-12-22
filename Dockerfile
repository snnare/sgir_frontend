# --- Stage 1: Build de la SPA con Node + pnpm ---
FROM docker.io/library/node:22-alpine AS build

WORKDIR /app

# Habilitar pnpm via corepack
RUN corepack enable && corepack prepare pnpm@10 --activate

# Copiar manifiestos primero para aprovechar el cache de capas
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

# Copiar configuracion y codigo fuente
COPY index.html tsconfig.json tsconfig.app.json tsconfig.node.json vite.config.ts ./
COPY public ./public
COPY src ./src

# URL base de la API consumida por el navegador (proxied por Nginx)
ARG VITE_API_URL=/api/sgir/v1
ENV VITE_API_URL=${VITE_API_URL}

RUN pnpm build

# --- Stage 2: Runtime ligero y no privilegiado con Nginx ---
FROM docker.io/nginxinc/nginx-unprivileged:1.27-alpine

# Host y puerto del backend en la red de contenedores (sobreescribible con -e)
ENV BACKEND_HOST=sgir_backend
ENV BACKEND_PORT=8000

# Plantilla de Nginx procesada automaticamente con envsubst al iniciar
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template

# Copiar los archivos estaticos generados por Vite
COPY --from=build --chown=nginx:nginx /app/dist /usr/share/nginx/html

EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:8080/healthz >/dev/null || exit 1
