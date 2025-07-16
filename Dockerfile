# Dockerfile for OCR PRISMA - Images Only
FROM node:18-slim

# Install basic dependencies (NO Poppler to avoid issues)
RUN apt-get update && apt-get install -y \
    python3 \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/

# Install dependencies
RUN npm run install-all

# Copy source code
COPY . .

# Build client
RUN cd client && npm run build

# Expose port
EXPOSE 10000

# Start server
CMD ["npm", "start"]
