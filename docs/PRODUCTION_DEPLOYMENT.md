# 🚀 Guía de Despliegue en Producción - PRISMA OCR

Esta guía detalla cómo desplegar PRISMA OCR en un entorno de producción profesional.

## 📋 Índice

- [🎯 Arquitectura de Producción](#-arquitectura-de-producción)
- [🛠️ Preparación del Servidor](#️-preparación-del-servidor)
- [🔧 Configuración del Sistema](#-configuración-del-sistema)
- [🐳 Despliegue con Docker](#-despliegue-con-docker)
- [🌐 Configuración de Nginx](#-configuración-de-nginx)
- [🔒 SSL/TLS con Let's Encrypt](#-ssltls-con-lets-encrypt)
- [⚡ PM2 para Gestión de Procesos](#-pm2-para-gestión-de-procesos)
- [💾 Base de Datos en Producción](#-base-de-datos-en-producción)
- [📊 Monitoreo y Logs](#-monitoreo-y-logs)
- [🔄 CI/CD Pipeline](#-cicd-pipeline)
- [🛡️ Seguridad y Hardening](#️-seguridad-y-hardening)
- [📈 Optimización y Escalabilidad](#-optimización-y-escalabilidad)

---

## 🎯 Arquitectura de Producción

### Arquitectura Recomendada

```
Internet
    │
    ▼
┌─────────────────┐
│  Load Balancer  │ (Nginx/HAProxy)
│  (SSL Termination) │
└─────────────────┘
    │
    ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Nginx Proxy   │    │   App Server 1  │    │   App Server N  │
│  (Reverse Proxy) │◄──►│  (Node.js+PM2)  │◄──►│  (Node.js+PM2)  │
└─────────────────┘    └─────────────────┘    └─────────────────┘
    │                           │                       │
    ▼                           ▼                       ▼
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Static Files  │    │   PostgreSQL    │    │   Redis Cache   │
│   (CDN/S3)      │    │   (Database)    │    │   (Session)     │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

### Componentes de Producción

- **Load Balancer**: Distribución de carga y alta disponibilidad
- **Reverse Proxy**: Nginx para SSL termination y proxy
- **App Servers**: Múltiples instancias de Node.js con PM2
- **Database**: PostgreSQL para datos persistentes
- **Cache**: Redis para sesiones y caché de resultados
- **Storage**: S3/MinIO para archivos estáticos
- **Monitoring**: Prometheus + Grafana + ELK Stack

---

## 🛠️ Preparación del Servidor

### Especificaciones Recomendadas

#### Servidor Mínimo
- **CPU**: 4 cores
- **RAM**: 8GB
- **Storage**: 100GB SSD
- **Bandwidth**: 100Mbps
- **OS**: Ubuntu 22.04 LTS / CentOS 8

#### Servidor Producción
- **CPU**: 8+ cores
- **RAM**: 16GB+
- **Storage**: 500GB SSD
- **Bandwidth**: 1Gbps
- **OS**: Ubuntu 22.04 LTS

#### Cluster Recomendado
- **Load Balancer**: 2x (4 cores, 8GB RAM)
- **App Servers**: 3x (8 cores, 16GB RAM)
- **Database**: 2x (8 cores, 32GB RAM) - Master/Slave
- **Monitoring**: 1x (4 cores, 8GB RAM)

### Configuración Inicial del Servidor

```bash
# Actualizar sistema
sudo apt update && sudo apt upgrade -y

# Instalar dependencias básicas
sudo apt install -y curl wget gnupg2 software-properties-common \
  ufw fail2ban htop git vim build-essential

# Configurar firewall
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow ssh
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable

# Configurar fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# Crear usuario para la aplicación
sudo adduser --system --group --home /opt/prismaocr prismaocr
sudo mkdir -p /opt/prismaocr/{app,logs,data,backups}
sudo chown -R prismaocr:prismaocr /opt/prismaocr
```

---

## 🔧 Configuración del Sistema

### Instalación de Node.js (Producción)

```bash
# Instalar Node.js LTS via NodeSource
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt-get install -y nodejs

# Verificar versión
node --version  # v18.x.x o superior
npm --version   # 9.x.x o superior

# Instalar PM2 globalmente
sudo npm install -g pm2

# Configurar PM2 para auto-start
sudo pm2 startup systemd -u prismaocr --hp /opt/prismaocr
```

### Instalación de Dependencias del Sistema

```bash
# Tesseract OCR
sudo apt install -y tesseract-ocr tesseract-ocr-spa tesseract-ocr-eng

# Poppler Utils para PDF
sudo apt install -y poppler-utils

# ImageMagick (opcional, para procesamiento avanzado)
sudo apt install -y imagemagick

# Sharp dependencies
sudo apt install -y libvips-dev

# Verificar instalaciones
tesseract --version
pdftoppm -h
```

### Variables de Entorno de Producción

```bash
# /opt/prismaocr/.env.production
NODE_ENV=production
PORT=3001

# Base de datos
DB_TYPE=postgresql
DB_HOST=localhost
DB_PORT=5432
DB_NAME=prismaocr_prod
DB_USER=prismaocr_user
DB_PASSWORD=secure_password_here

# API Keys (generar keys fuertes)
API_KEYS=PROD_KEY_2025,CLIENT_A_KEY,CLIENT_B_KEY

# Configuración de archivos
MAX_FILE_SIZE=52428800
UPLOAD_DIR=/opt/prismaocr/data/uploads
TEMP_DIR=/opt/prismaocr/data/temp

# Configuración de logs
LOG_LEVEL=info
LOG_DIR=/opt/prismaocr/logs

# Redis (cache)
REDIS_URL=redis://localhost:6379/0

# Rate limiting
RATE_LIMIT_WINDOW=900000
RATE_LIMIT_MAX=1000

# Configuración de OCR
OCR_WORKERS=4
OCR_TIMEOUT=30000

# Monitoreo
HEALTH_CHECK_ENABLED=true
METRICS_ENABLED=true

# Seguridad
JWT_SECRET=very_secure_jwt_secret_here
CORS_ORIGIN=https://yourdomain.com
TRUSTED_PROXIES=127.0.0.1,::1,10.0.0.0/8,172.16.0.0/12,192.168.0.0/16

# SSL/TLS
SSL_CERT_PATH=/etc/letsencrypt/live/yourdomain.com/fullchain.pem
SSL_KEY_PATH=/etc/letsencrypt/live/yourdomain.com/privkey.pem
```

---

## 🐳 Despliegue con Docker

### Dockerfile de Producción

```dockerfile
# Multi-stage build para optimizar tamaño
FROM node:18-alpine AS builder

# Instalar dependencias del sistema
RUN apk add --no-cache \
    python3 \
    make \
    g++ \
    vips-dev \
    poppler-utils \
    tesseract-ocr \
    tesseract-ocr-data-spa \
    tesseract-ocr-data-eng

WORKDIR /app

# Copiar package files
COPY package*.json ./
COPY server/package*.json ./server/

# Instalar dependencias de producción
RUN npm ci --only=production --omit=dev

# Etapa de producción
FROM node:18-alpine

# Instalar runtime dependencies
RUN apk add --no-cache \
    vips \
    poppler-utils \
    tesseract-ocr \
    tesseract-ocr-data-spa \
    tesseract-ocr-data-eng \
    && addgroup -g 1001 -S nodejs \
    && adduser -S prismaocr -u 1001

# Crear directorios necesarios
RUN mkdir -p /app/uploads /app/logs /app/data \
    && chown -R prismaocr:nodejs /app

WORKDIR /app

# Copiar aplicación desde builder
COPY --from=builder --chown=prismaocr:nodejs /app/node_modules ./node_modules
COPY --chown=prismaocr:nodejs server/ ./server/
COPY --chown=prismaocr:nodejs package.json ./

# Configurar usuario no-root
USER prismaocr

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node server/healthcheck.js || exit 1

EXPOSE 3001

CMD ["node", "server/index.js"]
```

### docker-compose.yml para Producción

```yaml
version: '3.8'

services:
  # Aplicación principal
  prismaocr-app:
    build: .
    container_name: prismaocr-app
    restart: unless-stopped
    environment:
      - NODE_ENV=production
      - DB_HOST=postgres
      - REDIS_URL=redis://redis:6379/0
    volumes:
      - /opt/prismaocr/data:/app/data
      - /opt/prismaocr/logs:/app/logs
    depends_on:
      - postgres
      - redis
    networks:
      - prismaocr-network
    deploy:
      replicas: 2
      resources:
        limits:
          cpus: '2'
          memory: 2G
        reservations:
          cpus: '1'
          memory: 1G

  # Base de datos PostgreSQL
  postgres:
    image: postgres:15-alpine
    container_name: prismaocr-postgres
    restart: unless-stopped
    environment:
      - POSTGRES_DB=prismaocr_prod
      - POSTGRES_USER=prismaocr_user
      - POSTGRES_PASSWORD=secure_password_here
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./init.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - prismaocr-network
    deploy:
      resources:
        limits:
          cpus: '2'
          memory: 4G

  # Redis para cache
  redis:
    image: redis:7-alpine
    container_name: prismaocr-redis
    restart: unless-stopped
    command: redis-server --appendonly yes --maxmemory 512mb --maxmemory-policy allkeys-lru
    volumes:
      - redis_data:/data
    networks:
      - prismaocr-network
    deploy:
      resources:
        limits:
          cpus: '0.5'
          memory: 512M

  # Nginx Reverse Proxy
  nginx:
    image: nginx:alpine
    container_name: prismaocr-nginx
    restart: unless-stopped
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - /etc/letsencrypt:/etc/letsencrypt:ro
      - /opt/prismaocr/logs/nginx:/var/log/nginx
    depends_on:
      - prismaocr-app
    networks:
      - prismaocr-network

  # Monitoreo con Prometheus
  prometheus:
    image: prom/prometheus
    container_name: prismaocr-prometheus
    restart: unless-stopped
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
      - prometheus_data:/prometheus
    networks:
      - prismaocr-network

  # Grafana para visualización
  grafana:
    image: grafana/grafana
    container_name: prismaocr-grafana
    restart: unless-stopped
    ports:
      - "3000:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin_password_here
    volumes:
      - grafana_data:/var/lib/grafana
    networks:
      - prismaocr-network

volumes:
  postgres_data:
  redis_data:
  prometheus_data:
  grafana_data:

networks:
  prismaocr-network:
    driver: bridge
```

### Scripts de Despliegue

```bash
#!/bin/bash
# deploy.sh - Script de despliegue automático

set -e

echo "🚀 Iniciando despliegue de PRISMA OCR..."

# Variables
APP_DIR="/opt/prismaocr/app"
BACKUP_DIR="/opt/prismaocr/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Crear backup
echo "📦 Creando backup..."
sudo -u prismaocr tar -czf "$BACKUP_DIR/backup_$TIMESTAMP.tar.gz" -C "$APP_DIR" .

# Detener servicios
echo "⏹️ Deteniendo servicios..."
sudo -u prismaocr pm2 stop prismaocr-api
docker-compose down --remove-orphans

# Actualizar código
echo "📥 Actualizando código..."
sudo -u prismaocr git -C "$APP_DIR" pull origin main

# Instalar dependencias
echo "📦 Instalando dependencias..."
sudo -u prismaocr npm --prefix "$APP_DIR" ci --only=production

# Ejecutar migraciones (si existen)
echo "🔄 Ejecutando migraciones..."
sudo -u prismaocr npm --prefix "$APP_DIR" run migrate

# Construir y levantar servicios
echo "🏗️ Construyendo servicios..."
docker-compose build --no-cache
docker-compose up -d

# Reiniciar PM2
echo "🔄 Reiniciando aplicación..."
sudo -u prismaocr pm2 restart prismaocr-api

# Health check
echo "🏥 Verificando salud del servicio..."
sleep 10
curl -f http://localhost:3001/api/commercial/health -H "X-API-Key: PROD_KEY_2025" || {
    echo "❌ Health check falló. Restaurando backup..."
    sudo -u prismaocr pm2 stop prismaocr-api
    sudo -u prismaocr tar -xzf "$BACKUP_DIR/backup_$TIMESTAMP.tar.gz" -C "$APP_DIR"
    sudo -u prismaocr pm2 start prismaocr-api
    exit 1
}

echo "✅ Despliegue completado exitosamente!"

# Limpiar backups antiguos (mantener últimos 5)
find "$BACKUP_DIR" -name "backup_*.tar.gz" -type f | sort -r | tail -n +6 | xargs rm -f

echo "🧹 Limpieza de backups completada"
```

---

## 🌐 Configuración de Nginx

### nginx.conf para Producción

```nginx
# /etc/nginx/nginx.conf
user nginx;
worker_processes auto;
pid /run/nginx.pid;
error_log /var/log/nginx/error.log warn;

events {
    worker_connections 1024;
    use epoll;
    multi_accept on;
}

http {
    # Basic Settings
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    server_tokens off;
    
    # MIME Types
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    
    # Logging
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                   '$status $body_bytes_sent "$http_referer" '
                   '"$http_user_agent" "$http_x_forwarded_for" '
                   'rt=$request_time uct="$upstream_connect_time" '
                   'uht="$upstream_header_time" urt="$upstream_response_time"';
    
    access_log /var/log/nginx/access.log main;
    
    # Gzip Compression
    gzip on;
    gzip_vary on;
    gzip_min_length 10240;
    gzip_proxied expired no-cache no-store private must-revalidate;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/x-javascript
        application/xml+rss
        application/javascript
        application/json;
    
    # Rate Limiting
    limit_req_zone $binary_remote_addr zone=api:10m rate=10r/s;
    limit_req_zone $binary_remote_addr zone=upload:10m rate=2r/s;
    
    # Upstream para balanceador de carga
    upstream prismaocr_backend {
        least_conn;
        server 127.0.0.1:3001 max_fails=3 fail_timeout=30s;
        server 127.0.0.1:3002 max_fails=3 fail_timeout=30s;
        server 127.0.0.1:3003 max_fails=3 fail_timeout=30s;
        
        # Health check (nginx-plus)
        # health_check interval=30s fails=2 passes=2;
        
        keepalive 32;
    }
    
    # Redirect HTTP to HTTPS
    server {
        listen 80;
        listen [::]:80;
        server_name yourdomain.com www.yourdomain.com;
        
        location /.well-known/acme-challenge/ {
            root /var/www/certbot;
        }
        
        location / {
            return 301 https://$server_name$request_uri;
        }
    }
    
    # HTTPS Server
    server {
        listen 443 ssl http2;
        listen [::]:443 ssl http2;
        server_name yourdomain.com www.yourdomain.com;
        
        # SSL Configuration
        ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
        ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
        ssl_trusted_certificate /etc/letsencrypt/live/yourdomain.com/chain.pem;
        
        # SSL Settings
        ssl_protocols TLSv1.2 TLSv1.3;
        ssl_ciphers ECDHE-RSA-AES256-GCM-SHA512:DHE-RSA-AES256-GCM-SHA512:ECDHE-RSA-AES256-GCM-SHA384:DHE-RSA-AES256-GCM-SHA384;
        ssl_prefer_server_ciphers off;
        ssl_session_cache shared:SSL:10m;
        ssl_session_timeout 10m;
        ssl_session_tickets off;
        
        # HSTS
        add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
        
        # Security Headers
        add_header X-Frame-Options "SAMEORIGIN" always;
        add_header X-Content-Type-Options "nosniff" always;
        add_header X-XSS-Protection "1; mode=block" always;
        add_header Referrer-Policy "no-referrer-when-downgrade" always;
        add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline'" always;
        
        # File Upload Limits
        client_max_body_size 52M;
        client_body_timeout 60s;
        client_header_timeout 60s;
        
        # API Routes
        location /api/commercial/ {
            limit_req zone=api burst=20 nodelay;
            
            proxy_pass http://prismaocr_backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            proxy_cache_bypass $http_upgrade;
            
            # Timeouts
            proxy_connect_timeout 30s;
            proxy_send_timeout 300s;
            proxy_read_timeout 300s;
            
            # Buffer settings
            proxy_buffering on;
            proxy_buffer_size 128k;
            proxy_buffers 4 256k;
            proxy_busy_buffers_size 256k;
        }
        
        # Upload endpoint con límite especial
        location /api/commercial/ocr-process {
            limit_req zone=upload burst=5 nodelay;
            
            proxy_pass http://prismaocr_backend;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
            
            # Timeouts aumentados para OCR
            proxy_connect_timeout 60s;
            proxy_send_timeout 600s;
            proxy_read_timeout 600s;
            
            # Desactivar buffering para uploads grandes
            proxy_request_buffering off;
        }
        
        # Health Check (sin rate limiting)
        location /api/commercial/health {
            access_log off;
            proxy_pass http://prismaocr_backend;
            proxy_set_header Host $host;
            proxy_connect_timeout 5s;
            proxy_send_timeout 5s;
            proxy_read_timeout 5s;
        }
        
        # Swagger UI
        location /api/commercial/docs {
            proxy_pass http://prismaocr_backend;
            proxy_http_version 1.1;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
            proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
            proxy_set_header X-Forwarded-Proto $scheme;
        }
        
        # Frontend (si existe)
        location / {
            root /opt/prismaocr/client/build;
            index index.html index.htm;
            try_files $uri $uri/ /index.html;
            
            # Cache para assets estáticos
            location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
                expires 1y;
                add_header Cache-Control "public, immutable";
            }
        }
        
        # Status page interno
        location /nginx_status {
            stub_status on;
            access_log off;
            allow 127.0.0.1;
            allow ::1;
            deny all;
        }
        
        # Deny access to hidden files
        location ~ /\. {
            deny all;
        }
    }
}
```

---

## 🔒 SSL/TLS con Let's Encrypt

### Instalación de Certbot

```bash
# Instalar Certbot
sudo apt install -y certbot python3-certbot-nginx

# Obtener certificado SSL
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renovación
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer

# Verificar auto-renovación
sudo certbot renew --dry-run
```

### Script de Renovación Automática

```bash
#!/bin/bash
# /opt/prismaocr/scripts/ssl-renewal.sh

LOG_FILE="/opt/prismaocr/logs/ssl-renewal.log"

echo "$(date '+%Y-%m-%d %H:%M:%S') - Iniciando renovación SSL" >> "$LOG_FILE"

# Renovar certificados
if sudo certbot renew --quiet --no-self-upgrade; then
    echo "$(date '+%Y-%m-%d %H:%M:%S') - Certificados renovados exitosamente" >> "$LOG_FILE"
    
    # Recargar Nginx
    if sudo systemctl reload nginx; then
        echo "$(date '+%Y-%m-%d %H:%M:%S') - Nginx recargado correctamente" >> "$LOG_FILE"
    else
        echo "$(date '+%Y-%m-%d %H:%M:%S') - ERROR: No se pudo recargar Nginx" >> "$LOG_FILE"
    fi
else
    echo "$(date '+%Y-%m-%d %H:%M:%S') - ERROR: Fallo en renovación SSL" >> "$LOG_FILE"
fi

# Limpiar logs antiguos (mantener 30 días)
find /opt/prismaocr/logs -name "ssl-renewal.log.*" -type f -mtime +30 -delete

echo "$(date '+%Y-%m-%d %H:%M:%S') - Proceso de renovación completado" >> "$LOG_FILE"
```

### Crontab para Renovación

```bash
# Ejecutar renovación semanalmente
0 2 * * 1 /opt/prismaocr/scripts/ssl-renewal.sh
```

---

## ⚡ PM2 para Gestión de Procesos

### Configuración PM2

```javascript
// /opt/prismaocr/ecosystem.config.js
module.exports = {
  apps: [
    {
      name: 'prismaocr-api',
      script: './server/index.js',
      cwd: '/opt/prismaocr/app',
      instances: 4,  // o 'max' para usar todos los cores
      exec_mode: 'cluster',
      
      // Variables de entorno
      env: {
        NODE_ENV: 'production',
        PORT: 3001
      },
      
      // Configuración de logs
      log_file: '/opt/prismaocr/logs/combined.log',
      out_file: '/opt/prismaocr/logs/out.log',
      error_file: '/opt/prismaocr/logs/error.log',
      log_date_format: 'YYYY-MM-DD HH:mm Z',
      
      // Configuración de restart
      watch: false,
      ignore_watch: ['node_modules', 'logs', 'uploads'],
      max_memory_restart: '2G',
      restart_delay: 4000,
      
      // Health monitoring
      min_uptime: '10s',
      max_restarts: 10,
      
      // Advanced settings
      kill_timeout: 5000,
      wait_ready: true,
      listen_timeout: 10000,
      
      // Node.js settings
      node_args: [
        '--max-old-space-size=2048',
        '--unhandled-rejections=strict'
      ]
    },
    
    // Worker para cleanup de archivos
    {
      name: 'prismaocr-cleanup',
      script: './server/workers/cleanup.js',
      cwd: '/opt/prismaocr/app',
      instances: 1,
      exec_mode: 'fork',
      cron_restart: '0 2 * * *',  // Reiniciar diariamente a las 2am
      
      env: {
        NODE_ENV: 'production'
      },
      
      log_file: '/opt/prismaocr/logs/cleanup.log',
      error_file: '/opt/prismaocr/logs/cleanup-error.log'
    }
  ]
};
```

### Comandos PM2 Esenciales

```bash
# Iniciar aplicación
sudo -u prismaocr pm2 start ecosystem.config.js

# Ver status
sudo -u prismaocr pm2 status

# Ver logs en tiempo real
sudo -u prismaocr pm2 logs prismaocr-api

# Reiniciar sin downtime
sudo -u prismaocr pm2 reload prismaocr-api

# Reiniciar forzado
sudo -u prismaocr pm2 restart prismaocr-api

# Monitoreo
sudo -u prismaocr pm2 monit

# Guardar configuración actual
sudo -u prismaocr pm2 save

# Ver métricas
sudo -u prismaocr pm2 show prismaocr-api

# Detener aplicación
sudo -u prismaocr pm2 stop prismaocr-api

# Eliminar del proceso
sudo -u prismaocr pm2 delete prismaocr-api
```

---

## 💾 Base de Datos en Producción

### Configuración PostgreSQL

```bash
# Instalar PostgreSQL 15
sudo apt install -y postgresql-15 postgresql-client-15 postgresql-contrib-15

# Configurar PostgreSQL
sudo -u postgres createuser --interactive prismaocr_user
sudo -u postgres createdb prismaocr_prod -O prismaocr_user

# Configurar contraseña
sudo -u postgres psql -c "ALTER USER prismaocr_user PASSWORD 'secure_password_here';"
```

### Script de Migración

```sql
-- /opt/prismaocr/sql/migration.sql
-- Migración de SQLite a PostgreSQL

-- Crear extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Tabla empresas (mejorada para producción)
CREATE TABLE IF NOT EXISTS empresas (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    codigo VARCHAR(10) UNIQUE NOT NULL,
    rubro VARCHAR(20),
    cuit VARCHAR(15),
    longitud_id VARCHAR(5),
    descripcion TEXT,
    ayuda TEXT,
    activo BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    
    -- Índices
    CONSTRAINT chk_codigo_length CHECK (LENGTH(codigo) >= 2),
    CONSTRAINT chk_longitud_id_numeric CHECK (longitud_id ~ '^[0-9]+$')
);

-- Crear índices para performance
CREATE INDEX IF NOT EXISTS idx_empresas_nombre ON empresas USING gin(nombre gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_empresas_codigo ON empresas(codigo);
CREATE INDEX IF NOT EXISTS idx_empresas_rubro ON empresas(rubro);
CREATE INDEX IF NOT EXISTS idx_empresas_activo ON empresas(activo);

-- Trigger para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_empresas_updated_at 
    BEFORE UPDATE ON empresas 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Tabla para logs de procesamiento (nueva)
CREATE TABLE IF NOT EXISTS processing_logs (
    id SERIAL PRIMARY KEY,
    uuid UUID DEFAULT uuid_generate_v4() UNIQUE NOT NULL,
    request_id VARCHAR(50),
    api_key VARCHAR(100),
    filename VARCHAR(255),
    file_size BIGINT,
    file_type VARCHAR(50),
    processing_time_ms INTEGER,
    empresa_detectada VARCHAR(100),
    monto_extraido DECIMAL(12,2),
    fecha_vencimiento DATE,
    success BOOLEAN,
    error_message TEXT,
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    
    -- Índices
    INDEX idx_processing_logs_created_at ON processing_logs(created_at),
    INDEX idx_processing_logs_api_key ON processing_logs(api_key),
    INDEX idx_processing_logs_success ON processing_logs(success)
);

-- Insertar datos iniciales de empresas
INSERT INTO empresas (nombre, codigo, rubro, cuit, longitud_id, descripcion, ayuda) VALUES
('Edesur', 'ESUR', 'ELEC', NULL, '8', 'Clave pago electronico', ''),
('Aysa', 'AYSA', 'AGUA', '30-50000000-1', '8', 'Clave pago agua', ''),
('Metrogas', 'MTGR', 'GAS', '30-51000000-1', '7', 'Clave pago gas', ''),
('Telecom', 'TCOM', 'TEL', '30-52000000-1', '10', 'Clave pago telefono', ''),
('Claro', 'CLAR', 'TEL', '30-53000000-1', '9', 'Clave pago celular', ''),
('Movistar', 'MOVI', 'TEL', '30-54000000-1', '8', 'Clave pago celular', ''),
('DirecTV', 'DRTV', 'TV', '30-55000000-1', '12', 'Clave pago television', ''),
('Cablevision', 'CABV', 'TV', '30-56000000-1', '10', 'Clave pago cable', ''),
('Telecentro', 'TCEN', 'INT', '30-57000000-1', '11', 'Clave pago internet', ''),
('Osde', 'OSDE', 'SALUD', '30-58000000-1', '9', 'Clave pago obra social', '')
ON CONFLICT (codigo) DO NOTHING;
```

### Configuración de Backup Automático

```bash
#!/bin/bash
# /opt/prismaocr/scripts/backup-db.sh

BACKUP_DIR="/opt/prismaocr/backups/database"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/prismaocr_backup_$TIMESTAMP.sql.gz"

# Crear directorio si no existe
mkdir -p "$BACKUP_DIR"

# Realizar backup
PGPASSWORD=secure_password_here pg_dump \
    -h localhost \
    -U prismaocr_user \
    -d prismaocr_prod \
    --verbose \
    --no-password \
    --create \
    --clean \
    | gzip > "$BACKUP_FILE"

if [ $? -eq 0 ]; then
    echo "$(date) - Backup exitoso: $BACKUP_FILE" >> "$BACKUP_DIR/backup.log"
    
    # Limpiar backups antiguos (mantener 7 días)
    find "$BACKUP_DIR" -name "prismaocr_backup_*.sql.gz" -type f -mtime +7 -delete
    
    # Opcional: Subir a S3
    # aws s3 cp "$BACKUP_FILE" "s3://your-backup-bucket/database/"
else
    echo "$(date) - ERROR en backup" >> "$BACKUP_DIR/backup.log"
    exit 1
fi
```

### Crontab para Backups

```bash
# Backup diario a las 3:00 AM
0 3 * * * /opt/prismaocr/scripts/backup-db.sh

# Backup semanal completo (domingos a las 2:00 AM)
0 2 * * 0 /opt/prismaocr/scripts/backup-full.sh
```

---

## 📊 Monitoreo y Logs

### Configuración de Prometheus

```yaml
# /opt/prismaocr/monitoring/prometheus.yml
global:
  scrape_interval: 15s
  evaluation_interval: 15s

rule_files:
  - "alert_rules.yml"

scrape_configs:
  - job_name: 'prismaocr-api'
    static_configs:
      - targets: ['localhost:3001']
    metrics_path: '/api/commercial/metrics'
    scrape_interval: 30s

  - job_name: 'node-exporter'
    static_configs:
      - targets: ['localhost:9100']

  - job_name: 'postgres'
    static_configs:
      - targets: ['localhost:9187']

  - job_name: 'nginx'
    static_configs:
      - targets: ['localhost:9113']

alerting:
  alertmanagers:
    - static_configs:
        - targets:
          - alertmanager:9093
```

### Reglas de Alertas

```yaml
# /opt/prismaocr/monitoring/alert_rules.yml
groups:
  - name: prismaocr_alerts
    rules:
    - alert: HighErrorRate
      expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.1
      for: 10m
      labels:
        severity: warning
      annotations:
        summary: "High error rate detected"
        description: "Error rate is {{ $value }} errors per second"

    - alert: HighResponseTime
      expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 5
      for: 5m
      labels:
        severity: warning
      annotations:
        summary: "High response time"
        description: "95th percentile response time is {{ $value }} seconds"

    - alert: ServiceDown
      expr: up{job="prismaocr-api"} == 0
      for: 1m
      labels:
        severity: critical
      annotations:
        summary: "PRISMA OCR service is down"
        description: "The PRISMA OCR API service has been down for more than 1 minute"

    - alert: HighMemoryUsage
      expr: (node_memory_MemTotal_bytes - node_memory_MemAvailable_bytes) / node_memory_MemTotal_bytes > 0.9
      for: 10m
      labels:
        severity: warning
      annotations:
        summary: "High memory usage"
        description: "Memory usage is above 90%"

    - alert: DiskSpaceLow
      expr: (node_filesystem_avail_bytes{mountpoint="/"} / node_filesystem_size_bytes{mountpoint="/"}) < 0.1
      for: 5m
      labels:
        severity: critical
      annotations:
        summary: "Disk space is running low"
        description: "Disk space is below 10%"
```

### ELK Stack para Logs

```yaml
# docker-compose-elk.yml
version: '3.8'

services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.5.0
    container_name: elasticsearch
    environment:
      - discovery.type=single-node
      - xpack.security.enabled=false
      - "ES_JAVA_OPTS=-Xms2g -Xmx2g"
    volumes:
      - elasticsearch_data:/usr/share/elasticsearch/data
    ports:
      - "9200:9200"

  kibana:
    image: docker.elastic.co/kibana/kibana:8.5.0
    container_name: kibana
    environment:
      - ELASTICSEARCH_HOSTS=http://elasticsearch:9200
    ports:
      - "5601:5601"
    depends_on:
      - elasticsearch

  logstash:
    image: docker.elastic.co/logstash/logstash:8.5.0
    container_name: logstash
    volumes:
      - ./logstash/pipeline:/usr/share/logstash/pipeline
      - /opt/prismaocr/logs:/var/log/prismaocr
    ports:
      - "5044:5044"
    depends_on:
      - elasticsearch

volumes:
  elasticsearch_data:
```

### Configuración Logstash

```ruby
# /opt/prismaocr/monitoring/logstash/pipeline/prismaocr.conf
input {
  file {
    path => "/var/log/prismaocr/combined.log"
    start_position => "beginning"
    sincedb_path => "/dev/null"
    codec => "json"
    tags => ["prismaocr", "application"]
  }
  
  file {
    path => "/var/log/nginx/access.log"
    start_position => "beginning"
    sincedb_path => "/dev/null"
    tags => ["nginx", "access"]
  }
}

filter {
  if "prismaocr" in [tags] {
    json {
      source => "message"
    }
    
    date {
      match => [ "timestamp", "ISO8601" ]
    }
    
    if [level] == "error" {
      mutate {
        add_tag => [ "error" ]
      }
    }
  }
  
  if "nginx" in [tags] {
    grok {
      match => { 
        "message" => "%{NGINXACCESS}"
      }
    }
    
    date {
      match => [ "timestamp", "dd/MMM/yyyy:HH:mm:ss Z" ]
    }
  }
}

output {
  elasticsearch {
    hosts => ["elasticsearch:9200"]
    index => "prismaocr-%{+YYYY.MM.dd}"
  }
  
  # También enviar a stdout para debugging
  stdout {
    codec => rubydebug
  }
}
```

---

## 🔄 CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/production.yml
name: Deploy to Production

on:
  push:
    branches: [main]
    tags: ['v*']
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '18'
  DOCKER_REGISTRY: your-registry.com
  IMAGE_NAME: prismaocr-api

jobs:
  test:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: test_password
          POSTGRES_DB: prismaocr_test
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5

    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
    
    - name: Install system dependencies
      run: |
        sudo apt-get update
        sudo apt-get install -y tesseract-ocr tesseract-ocr-spa tesseract-ocr-eng poppler-utils
    
    - name: Install dependencies
      run: |
        npm ci
        cd server && npm ci
    
    - name: Run tests
      run: |
        npm run test
        cd server && npm run test
      env:
        NODE_ENV: test
        DB_HOST: localhost
        DB_USER: postgres
        DB_PASSWORD: test_password
        DB_NAME: prismaocr_test
    
    - name: Run security audit
      run: npm audit --audit-level=high

  build:
    needs: test
    runs-on: ubuntu-latest
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Set up Docker Buildx
      uses: docker/setup-buildx-action@v2
    
    - name: Login to Registry
      uses: docker/login-action@v2
      with:
        registry: ${{ env.DOCKER_REGISTRY }}
        username: ${{ secrets.DOCKER_USERNAME }}
        password: ${{ secrets.DOCKER_PASSWORD }}
    
    - name: Extract metadata
      id: meta
      uses: docker/metadata-action@v4
      with:
        images: ${{ env.DOCKER_REGISTRY }}/${{ env.IMAGE_NAME }}
        tags: |
          type=ref,event=branch
          type=ref,event=pr
          type=sha,prefix=sha-
          type=raw,value=latest,enable={{is_default_branch}}
    
    - name: Build and push
      uses: docker/build-push-action@v4
      with:
        context: .
        file: ./Dockerfile.prod
        push: true
        tags: ${{ steps.meta.outputs.tags }}
        labels: ${{ steps.meta.outputs.labels }}
        cache-from: type=gha
        cache-to: type=gha,mode=max

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.event_name == 'push' && github.ref == 'refs/heads/main'
    environment: production
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Deploy to production
      uses: appleboy/ssh-action@v0.1.5
      with:
        host: ${{ secrets.PROD_HOST }}
        username: ${{ secrets.PROD_USER }}
        key: ${{ secrets.PROD_SSH_KEY }}
        script: |
          cd /opt/prismaocr
          ./scripts/deploy.sh ${{ env.DOCKER_REGISTRY }}/${{ env.IMAGE_NAME }}:latest
    
    - name: Health Check
      run: |
        sleep 30
        curl -f https://yourdomain.com/api/commercial/health \
          -H "X-API-Key: ${{ secrets.PROD_API_KEY }}" || exit 1
    
    - name: Notify Slack
      if: always()
      uses: 8398a7/action-slack@v3
      with:
        status: ${{ job.status }}
        channel: '#deployments'
        webhook_url: ${{ secrets.SLACK_WEBHOOK }}
```

### Script de Deployment Automatizado

```bash
#!/bin/bash
# /opt/prismaocr/scripts/deploy.sh

set -e

NEW_IMAGE="$1"
if [ -z "$NEW_IMAGE" ]; then
    echo "❌ Error: Debe especificar la imagen Docker"
    exit 1
fi

echo "🚀 Iniciando deployment de $NEW_IMAGE"

# Variables
COMPOSE_FILE="/opt/prismaocr/docker-compose.prod.yml"
BACKUP_DIR="/opt/prismaocr/backups"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)

# Pre-deployment checks
echo "🔍 Ejecutando pre-deployment checks..."

# Verificar espacio en disco
AVAILABLE_SPACE=$(df / | tail -1 | awk '{print $4}')
if [ "$AVAILABLE_SPACE" -lt 5242880 ]; then  # 5GB en KB
    echo "❌ Espacio insuficiente en disco"
    exit 1
fi

# Verificar que la imagen existe
if ! docker pull "$NEW_IMAGE"; then
    echo "❌ No se pudo descargar la imagen $NEW_IMAGE"
    exit 1
fi

# Crear backup de la BD
echo "📦 Creando backup de base de datos..."
/opt/prismaocr/scripts/backup-db.sh

# Health check pre-deployment
echo "🏥 Health check pre-deployment..."
HEALTH_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/api/commercial/health -H "X-API-Key: PROD_KEY_2025" || echo "000")

if [ "$HEALTH_STATUS" != "200" ]; then
    echo "⚠️ Servicio no responde correctamente antes del deployment"
fi

# Actualizar docker-compose con nueva imagen
echo "📝 Actualizando configuración..."
sed -i "s|image: .*prismaocr-api.*|image: $NEW_IMAGE|g" "$COMPOSE_FILE"

# Blue-Green Deployment
echo "🔄 Iniciando blue-green deployment..."

# Crear nueva instancia (green)
docker-compose -f "$COMPOSE_FILE" up -d --no-deps --scale prismaocr-app=2 prismaocr-app

# Esperar que la nueva instancia esté lista
echo "⏳ Esperando que la nueva instancia esté lista..."
sleep 30

# Health check de la nueva instancia
NEW_CONTAINER=$(docker ps --filter "ancestor=$NEW_IMAGE" --format "{{.ID}}" | head -1)
if [ -z "$NEW_CONTAINER" ]; then
    echo "❌ No se encontró contenedor con la nueva imagen"
    exit 1
fi

NEW_PORT=$(docker port "$NEW_CONTAINER" 3001 | cut -d: -f2)
HEALTH_URL="http://localhost:$NEW_PORT/api/commercial/health"

for i in {1..10}; do
    if curl -f "$HEALTH_URL" -H "X-API-Key: PROD_KEY_2025" >/dev/null 2>&1; then
        echo "✅ Nueva instancia respondiendo correctamente"
        break
    fi
    
    if [ $i -eq 10 ]; then
        echo "❌ Nueva instancia no responde después de 10 intentos"
        echo "🔄 Rollback..."
        docker-compose -f "$COMPOSE_FILE" up -d --no-deps --scale prismaocr-app=1 prismaocr-app
        exit 1
    fi
    
    echo "⏳ Esperando nueva instancia... ($i/10)"
    sleep 10
done

# Quitar instancia antigua (blue)
echo "🗑️ Removiendo instancia anterior..."
docker-compose -f "$COMPOSE_FILE" up -d --no-deps --scale prismaocr-app=1 prismaocr-app

# Limpieza de imágenes antiguas
echo "🧹 Limpiando imágenes antiguas..."
docker image prune -f
docker system prune -f --volumes

# Health check final
echo "🏥 Health check final..."
sleep 10
if curl -f http://localhost:3001/api/commercial/health -H "X-API-Key: PROD_KEY_2025" >/dev/null 2>&1; then
    echo "✅ Deployment completado exitosamente"
    
    # Notificar éxito
    curl -X POST "$SLACK_WEBHOOK_URL" \
        -H 'Content-type: application/json' \
        --data "{\"text\":\"✅ PRISMA OCR deployment exitoso: $NEW_IMAGE\"}" || true
else
    echo "❌ Health check final falló"
    exit 1
fi

# Post-deployment tasks
echo "🔧 Ejecutando tareas post-deployment..."

# Restart de servicios relacionados
systemctl reload nginx

# Limpiar logs antiguos
find /opt/prismaocr/logs -name "*.log" -type f -mtime +30 -delete

echo "🎉 Deployment completado en $(date)"
```

---

Esta guía de deployment cubre todos los aspectos necesarios para un despliegue profesional de PRISMA OCR en producción, incluyendo alta disponibilidad, monitoreo, seguridad y automatización completa del proceso.
