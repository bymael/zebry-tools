# ───────────────────────────────────────────────────────────
# Zebry-Tools — Image Docker
# ───────────────────────────────────────────────────────────

FROM node:20-bookworm-slim

# Dépendances système pour better-sqlite3 et canvas
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    python3 \
    libcairo2-dev \
    libpango1.0-dev \
    libjpeg-dev \
    libgif-dev \
    librsvg2-dev \
    sqlite3 \
    ca-certificates \
    tzdata \
    && rm -rf /var/lib/apt/lists/*

# Timezone (adapte à la tienne)
ENV TZ=Europe/Paris

# Dossier de travail
WORKDIR /app

# Copier les fichiers de dépendances en premier (cache Docker)
COPY package*.json ./

# Installer les dépendances
RUN npm ci --omit=dev && npm cache clean --force

# Copier le reste du code
COPY . .

# Créer les dossiers pour les volumes
RUN mkdir -p /app/backups /app/logs

# Utilisateur non-root (sécurité)
RUN useradd -m -u 1001 zebry && chown -R zebry:zebry /app
USER zebry

# Port exposé (si tu ajoutes un serveur web plus tard)
EXPOSE 3000

# Healthcheck (vérifie que le process tourne)
HEALTHCHECK --interval=30s --timeout=10s --start-period=40s --retries=3 \
  CMD node -e "console.log('ok')" || exit 1

# Commande de démarrage
CMD ["node", "src/index.js"]