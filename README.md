# 🦓 Zebry-Tools

> Bot Discord complet de gestion de serveur : XP, invitations, statistiques, rôles automatiques, profils personnalisés, starboard, sondages, et bien plus.

[![Discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?logo=discord&logoColor=white)](https://discord.js.org)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)](https://sqlite.org)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**Plus de 130 commandes** réparties dans **6 modules**, avec **8 tâches cron automatiques**.

---

## 📋 Table des matières

- [Fonctionnalités](#-fonctionnalités)
- [Prérequis](#-prérequis)
- [Installation](#-installation)
  - [Méthode 1 — Locale (Node.js)](#méthode-1--locale-nodejs)
  - [Méthode 2 — Docker](#méthode-2--docker)
  - [Méthode 3 — Proxmox (multi-bots)](#méthode-3--proxmox-multi-bots)
- [Configuration](#️-configuration)
- [Structure du projet](#-structure-du-projet)
- [Commandes](#-commandes)
- [Tâches automatiques](#-tâches-automatiques-cron)
- [Logs](#-logs)
- [Sauvegardes](#-sauvegardes)
- [Mise à jour](#-mise-à-jour)
- [Dépannage](#-dépannage)
- [Licence](#-licence)

---

## ✨ Fonctionnalités

### 🎚️ Module Levels
- XP par message et par vocal
- Rôles automatiques par niveau (avec cumul optionnel)
- Messages de passage de niveau personnalisables
- Leaderboard
- Cooldown configurable
- Gestion manuelle de l'XP (`add`, `remove`, `reset`, `resetall`)
- Rates XP configurables par salon

### 📨 Module Invitations
- Tracking précis des invitations (comparaison de cache)
- Rôles automatiques par nombre d'invitations
- Messages de join/leave personnalisables (avec variables)
- Invitations d'événement (bonus) séparées
- Leaderboard invitations et events
- Historique complet des joins/leaves
- Fakelimit (ignorer les comptes trop récents)
- Reset au leave configurable (invites, events, XP)

### 📊 Module Statistiques
- Compteurs de salons en temps réel (membres, bots, boosts, etc.)
- Statistiques serveur / membre / salon
- Top membres les plus actifs (messages, vocal, invitations)
- Graphes d'évolution (Chart.js)
- Rôles star (jour/semaine, voc/msg)
- Starboard
- Liste des membres inactifs
- Embed de statistiques
- Sondages

### 🛠️ Module Gestion serveur
- Profils personnalisés (champs custom)
- Système de réputation
- Anniversaires avec rôle automatique
- Rôles de badge (staff, partner, hype squad, etc.)
- Historique des pseudos
- Picart (compilation d'avatars)
- Commandes publiques (salons autorisés)
- Réinitialisation serveur

### 🤖 Module Contrôle du bot
- Statut, activité, nom, avatar, bannière
- Système d'owners
- Whitelist de serveurs
- Gestion multi-serveurs
- Changement de préfixe
- Mode text/slash/hybrid
- Thème des embeds

### 👤 Module Commandes publiques
- `;help` avec menu interactif
- `;profil` et `;profil-set`
- `;rep` (réputation)
- `;bday` (anniversaire)
- `;prevnames`
- `;zebry` (serveur support)

---

## 🔧 Prérequis

| Outil | Version | Obligatoire |
|---|---|---|
| **Node.js** | ≥ 20 | ✅ |
| **npm** | ≥ 9 | ✅ |
| **Docker** | ≥ 24 | ❌ (recommandé pour prod) |
| **Docker Compose** | ≥ 2 | ❌ (recommandé pour prod) |
| Compte Discord + serveur | — | ✅ |

---

## 🚀 Installation

### Méthode 1 — Locale (Node.js)

#### 1. Créer le bot sur Discord

1. Va sur https://discord.com/developers/applications
2. **New Application** → nomme-le **"Zebry-Tools"**
3. Onglet **Bot** :
   - **Reset Token** → copie le token (garde-le secret)
   - Active les **3 intents privilégiés** :
     - ✅ Presence Intent
     - ✅ Server Members Intent
     - ✅ Message Content Intent
4. Onglet **OAuth2 → General** → copie le **Client ID**
5. Onglet **OAuth2 → URL Generator** :
   - Scopes : `bot` + `applications.commands`
   - Permissions : `Administrator` (ou au minimum les permissions listées [ici](#permissions-recommandées))
   - Copie l'URL générée et invite le bot sur ton serveur

#### 2. Cloner / copier le projet

```bash
mkdir zebry-tools && cd zebry-tools
# Copie tous les fichiers du projet dans ce dossier
```

#### 3. Configurer `.env`

```bash
cp .env.example .env
nano .env
```

Remplis :

```env
DISCORD_TOKEN=ton_token_ici
CLIENT_ID=ton_client_id
GUILD_ID=ton_serveur_de_test
MAIN_PREFIX=;
```

| Variable | Obligatoire | Description |
|---|---|---|
| `DISCORD_TOKEN` | ✅ | Token du bot (portail → Bot → Reset Token) |
| `CLIENT_ID` | ✅ | Application ID (portail → OAuth2 → General) |
| `GUILD_ID` | ⚠️ | Serveur de test (clic droit serveur → Copier l'ID, mode dev activé) |
| `MAIN_PREFIX` | ❌ | Préfixe par défaut (défaut : `;`) |

#### 4. Installer

```bash
npm install
```

Si `better-sqlite3` échoue à compiler :

```bash
# Linux (Debian/Ubuntu)
sudo apt install build-essential python3
npm rebuild better-sqlite3

# Windows
npm install --global windows-build-tools
npm rebuild better-sqlite3

# macOS
xcode-select --install
npm rebuild better-sqlite3
```

#### 5. Déployer les slash commands

```bash
# Sur ton serveur de test (propagation immédiate)
npm run deploy

# Pour la production (global, ~1h de propagation)
npm run deploy:global
```

#### 6. Lancer

```bash
# Production
npm start

# Développement (redémarre auto)
npm run dev
```

#### 7. Vérifier

Dans la console :

```
[INFO] 🦓 Zebry-Tools connecté en tant que Zebry-Tools#1234
[INFO] 🌐 1 serveur(s) connecté(s)
[INFO] ⏰ Démarrage des tâches cron...
[SUCCESS] ✅ Zebry-Tools est prêt.
```

Dans Discord :

```
;help
```

Le bot doit répondre.

---

### Méthode 2 — Docker

#### 1. Préparer

```bash
cp .env.example .env
nano .env  # remplis DISCORD_TOKEN, CLIENT_ID, GUILD_ID
```

#### 2. Lancer

```bash
docker compose up -d
```

#### 3. Déployer les slash commands

```bash
docker compose exec zebry-tools npm run deploy
```

#### 4. Vérifier

```bash
docker compose ps          # STATUS: Up (healthy)
docker compose logs -f     # voir les logs en temps réel
```

#### 5. Arrêter

```bash
docker compose down
```

---

### Méthode 3 — Proxmox (multi-bots)

Pour héberger **plusieurs bots Discord** sur un même serveur Proxmox, la solution recommandée est un **LXC dédié** avec Docker Compose.

#### 1. Créer le LXC sur l'hôte Proxmox

```bash
# Sur l'hôte Proxmox en root
bash create-bot-host.sh
```

Le script crée automatiquement un LXC Debian 12 avec :
- 4 cores / 4 Go RAM / 20 Go disque
- Docker + Docker Compose
- Portainer (interface web de gestion)
- Watchtower (mises à jour auto)
- Structure `/opt/bots/` prête à l'emploi

#### 2. Se connecter au LXC

```bash
ssh root@<IP_DU_LXC>
```

#### 3. Copier tes bots

```bash
cd /opt/bots

# Méthode 1 — depuis Git
git clone <ton-repo> zebry-tools

# Méthode 2 — depuis ton PC (SCP)
# scp -r /chemin/local/zebry-tools root@<IP>:/opt/bots/
```

#### 4. Créer le `docker-compose.yml`

Voir le fichier `docker-compose.yml` fourni à la racine du projet. Il orchestre tous tes bots.

#### 5. Créer le `.env` de chaque bot

```bash
nano /opt/bots/zebry-tools/.env
```

#### 6. Déployer et lancer

```bash
# Déploie les slash commands
cd /opt/bots/zebry-tools
docker run --rm -v "$PWD":/app -w /app node:20 npm install
docker run --rm -v "$PWD":/app -w /app node:20 npm run deploy

# Lance tous les bots
cd /opt/bots
./manage.sh start
```

#### 7. Gérer via Portainer

Ouvre **http://<IP_DU_LXC>:9000** dans ton navigateur :

- Crée ton compte admin au premier accès
- Tu vois tous tes bots en temps réel (CPU, RAM, réseau)
- Clique sur un bot pour voir ses logs, le redémarrer, ouvrir un terminal

#### 8. Commandes utiles

```bash
cd /opt/bots

./manage.sh status              # État + ressources de tous les bots
./manage.sh logs zebry-tools    # Logs d'un bot en temps réel
./manage.sh restart zebry-tools # Redémarre un bot
./manage.sh rebuild zebry-tools # Reconstruit l'image + redémarre
./manage.sh update              # git pull + rebuild + restart sur tous
./manage.sh backup              # Sauvegarde tous les data.db
./manage.sh add bot-2           # Crée la structure d'un nouveau bot
```

---

## ⚙️ Configuration

### Fichier `src/config.js`

```js
export const config = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID,
  defaultPrefix: process.env.MAIN_PREFIX || ';',
  botName: 'Zebry-Tools',
  colors: {
    primary: '#8B5CF6',   // violet
    success: '#57F287',   // vert
    error: '#ED4245',     // rouge
    warning: '#FEE75C',   // jaune
  },
  xp: {
    msgMin: 15,           // XP min par message
    msgMax: 25,           // XP max par message
    voicePerMinute: 5,    // XP par minute vocale
    baseLevelXp: 100,     // XP de base
    exponent: 1.5,        // Courbe d'XP
  },
};
```

### Permissions recommandées

Si tu ne veux pas donner `Administrator`, coche au minimum :

**General Server :**
- View Channels, Manage Channels, Manage Roles, Manage Webhooks

**Membership :**
- Create Invite, Change Nickname, Manage Nicknames, Moderate Members

**Text Channel :**
- Send Messages, Send Messages in Threads, Embed Links, Attach Files,
  Read Message History, Add Reactions, Use External Emojis,
  Manage Messages, Use Application Commands

**Voice :**
- Connect, Speak, Move Members

⚠️ **Important** : le rôle du bot doit être **au-dessus** de tous les rôles qu'il doit gérer dans la hiérarchie du serveur.

---

## 📁 Structure du projet

```
zebry-tools/
├── .env                    # Variables sensibles (non versionné)
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── Dockerfile
├── docker-compose.yml
├── data.db                 # SQLite (généré auto)
├── backups/                # Sauvegardes auto (généré)
├── logs/                   # Logs rotatifs (généré)
└── src/
    ├── index.js            # Point d'entrée
    ├── deploy-commands.js  # Déploiement des slash
    ├── config.js
    ├── logger.js           # Système de logs
    ├── database/
    │   ├── schema.sql
    │   └── db.js
    ├── handlers/
    │   ├── commandHandler.js
    │   └── eventHandler.js
    ├── events/             # 8 events Discord
    ├── modules/            # 6 modules de commandes
    ├── tasks/              # 8 tâches cron
    └── utils/
        ├── counters.js
        ├── embeds.js
        ├── permissions.js
        ├── time.js
        └── flags.js
```

---

## 🎮 Commandes

Préfixe par défaut : `;` (configurable par serveur via `;prefix`).

Chaque commande existe **en version préfixe ET slash**.

### 🎚️ Levels

| Commande | Description |
|---|---|
| `;level [membre]` | Niveau d'un membre |
| `;leaderboard level` | Classement des niveaux |
| `;cooldown <temps>` | Cooldown XP entre messages |
| `;rate level/message/voc/mute` | Rates XP |
| `;rolelevel add/del/cumul/list` | Rôles de niveau |
| `;lvlmessage on/off/set` | Messages de niveau |
| `;xp add/remove/reset/resetall` | Gestion manuelle XP |
| `;settingslevel` | Paramètres du module |

### 📨 Invitations

| Commande | Description |
|---|---|
| `;invite [membre]` | Invitations d'un membre |
| `;leaderboard invite/event` | Classements |
| `;joinsetup channel/message/embed` | Config join |
| `;leavesetup channel/message/embed` | Config leave |
| `;roleinvite add/del/cumul/list` | Rôles d'invitation |
| `;roleevent add/del/list` | Rôles d'event |
| `;manageinvite add/del/reset/resetall` | Gestion manuelle |
| `;manageevent add/del/reset/resetall` | Gestion events |
| `;leavereset invite/event/xp` | Reset au leave |
| `;listinvite` `;listjoin` `;listvanity` | Listes |
| `;fakelimit <jours>` | Ignore les comptes récents |
| `;settingsinvite` | Paramètres |

### 📊 Statistiques

| Commande | Description |
|---|---|
| `;compteur add/del/list` | Salons compteurs |
| `;stats server/user/channel/best` | Statistiques détaillées |
| `;inactif <temps>` | Membres inactifs |
| `;listbday` | Anniversaires |
| `;poll <question> <options>` | Sondage |
| `;roleancient add/del/cumul/list` | Rôles d'ancienneté |
| `;rolebadge add/del/list` | Rôles de badge |
| `;roleboost add/del/cumul/list` | Rôles de boost |
| `;rolebday <role>` | Rôle d'anniversaire |
| `;rolevoc` | Rôles vocaux |
| `;star on/off/roles/allow/deny` | Rôles star |
| `;starboard channel/threshold/off` | Starboard |
| `;statembed` | Embed de stats |
| `;graph` | Graphe d'activité |
| `;settingsglobal` | Paramètres globaux |
| `;resetallstats` | Reset stats |

### 🛠️ Gestion serveur

| Commande | Description |
|---|---|
| `;ping` | Latence |
| `;prefix <prefix>` | Préfixe du serveur |
| `;rep <membre>` | +1 réputation |
| `;managerep add/del` | Gestion réputation |
| `;badge <emoji>` | Liste avec badge |
| `;picart` | Compile les avatars |
| `;profil [membre]` | Profil |
| `;profilset <champ> <valeur>` | Modifie son profil |
| `;profilput <membre> <champ> <valeur>` | Modifie un profil |
| `;profilbadge <cible> <emoji>` | Badge de profil |
| `;bday <JJ/MM>` | Anniversaire |
| `;prevnames [membre]` | Anciens pseudos |
| `;clearprevnames` | Supprime l'historique |
| `;public allow/deny` | Commandes publiques |
| `;resetserver` | Reset serveur |
| `;settingsephemeral` | Commandes invisibles |
| `;settingsprofil` | Champs de profil |

### 🤖 Contrôle du bot

| Commande | Description |
|---|---|
| `;setname <nom>` | Nom du bot |
| `;setpic <url>` | Avatar du bot |
| `;setbanner <url>` | Bannière du bot |
| `;setprofil` | Nom + pdp + bannière |
| `;theme <couleur>` | Couleur des embeds |
| `;status <online/idle/dnd/invisible>` | Statut |
| `;activity <type> <texte>` | Activité |
| `;removeactivity` | Supprime l'activité |
| `;owner [membre]` | Ajoute/liste les owners |
| `;unowner <membre>` | Retire un owner |
| `;clearowners` | Supprime tous les owners |
| `;wl add/del/show/clear` | Whitelist |
| `;server list/leave/invite` | Gestion serveurs |
| `;mode <text/hybrid/slash>` | Mode des commandes |
| `;mainprefix <prefix>` | Préfixe par défaut |
| `;mybots` | Liens d'invitation |
| `;changelog` | Historique |
| `;helptype <type>` | Type de menu help |
| `;autoupdate <on/off>` | Auto-update |
| `;updatebot` | Redémarre le bot |

### 👤 Public

| Commande | Description |
|---|---|
| `;help [module]` | Aide interactive |
| `;zebry` | Serveur support |
| `;replb` | Classement réputation |

---

## ⏰ Tâches automatiques (cron)

| Tâche | Fréquence | Rôle |
|---|---|---|
| Anniversaires | Tous les jours à 00:05 | Donne le rôle bday aux membres dont c'est l'anniversaire |
| Rôles ancienneté | Toutes les heures | Donne les rôles selon la date d'arrivée |
| Rôles boost | Toutes les 30 min | Donne les rôles selon la durée de boost |
| Rôles badge | Toutes les 6h | Donne les rôles selon les flags Discord |
| Rôles star (jour) | Tous les jours à 00:10 | Récompense le membre le plus actif du jour |
| Rôles star (semaine) | Lundi à 00:15 | Récompense le membre le plus actif de la semaine |
| Compteurs | Toutes les 10 min | Met à jour les salons compteurs |
| Nettoyage + backup | Tous les jours à 03:00 | Nettoie la DB + backup `data.db` |

---

## 📝 Logs

Le bot utilise un **système de logs rotatif** (5 Mo max, 7 fichiers conservés).

### Emplacements

```
logs/
├── combined.log       # Tous les logs (info, warn, error, cmd, debug)
├── error.log          # Erreurs uniquement
└── *.log.YYYY-MM-DD   # Rotations historiques
```

### Niveaux de log

| Niveau | Usage | Visible en prod |
|---|---|---|
| `info` | Infos générales | ✅ |
| `success` | Opérations réussies | ✅ |
| `warn` | Avertissements | ✅ |
| `error` | Erreurs | ✅ |
| `debug` | Détails techniques | ❌ (dev uniquement) |
| `command` | Audit des commandes | ✅ |

### Voir les logs

```bash
# En local
tail -f logs/combined.log

# Avec Docker
docker compose logs -f zebry-tools

# Avec Portainer
# → Clique sur le bot → onglet "Logs"
```

---

## 💾 Sauvegardes

### Manuel

```bash
# Sauvegarde simple
cp data.db data.db.backup

# Avec SQLite (safe même bot en marche)
sqlite3 data.db ".backup data.db.backup"
```

### Automatique

La tâche `cleanup.js` fait un **backup quotidien à 3h** dans `./backups/`, avec **30 jours de rétention**.

```
backups/
├── data-2024-01-15.db
├── data-2024-01-14.db
└── ...
```

### Restaurer

```bash
# Arrêter le bot
docker compose down   # ou pm2 stop zebry-tools

# Restaurer
cp backups/data-2024-01-15.db data.db

# Relancer
docker compose up -d  # ou pm2 start zebry-tools
```

### Backup du LXC entier (Proxmox)

Sur l'hôte Proxmox :

1. Sélectionne le LXC `discord-bots`
2. Onglet **Backup** → **Schedule**
3. Configure : `daily 04:00`, Mode `Snapshot`, Compression `ZSTD`

---

## 🔄 Mise à jour

### Locale

```bash
git pull
npm install
npm run deploy:global    # si de nouvelles slash commands
npm start
```

### Docker

```bash
git pull
docker compose up -d --build
```

### Proxmox (multi-bots)

```bash
cd /opt/bots
./manage.sh update
```

Ou pour un bot spécifique :

```bash
./manage.sh update zebry-tools
```

---

## 🐛 Dépannage

### Le bot ne démarre pas

```bash
# Vérifier les logs
cat logs/error.log
tail -50 logs/combined.log
```

### `TokenInvalid`

→ Le token dans `.env` est faux. Recopie-le depuis le portail Discord (Bot → Reset Token → Copy).

### `Used disallowed intents`

→ Active les 3 intents sur le portail (Presence, Members, MessageContent).

### `Missing Permissions`

→ Le rôle du bot doit être **au-dessus** des rôles qu'il gère. Glisse-le tout en haut dans Paramètres du serveur → Rôles.

### `SQLITE_BUSY`

→ Deux processus utilisent la DB. Tue-les :

```bash
pkill node
# ou
docker compose restart zebry-tools
```

### `SQLITE_CANTOPEN`

→ Problème de droits d'écriture. Vérifie :

```bash
chmod 755 .
ls -la data.db
```

### `better-sqlite3` ne compile pas

```bash
# Linux
sudo apt install build-essential python3
npm rebuild better-sqlite3

# Windows
npm install --global windows-build-tools
npm rebuild better-sqlite3
```

### Les slash commands n'apparaissent pas

→ Attends 1h (propagation globale) ou utilise `npm run deploy` (local, immédiat).

### `data.db` ne se crée pas

→ Vérifie les droits puis relance :

```bash
chmod 755 .
npm start
```

### `VM 200 already exists` (Proxmox)

→ L'ID 200 est déjà pris. Change `CTID=200` en `CTID=201` dans `create-bot-host.sh`, ou supprime la VM existante :

```bash
qm list | grep 200
qm destroy 200 --force
```

### `Portainer inaccessible` (Proxmox)

→ Vérifie que le port 9000 est bien exposé et que le firewall Proxmox l'autorise :

```bash
# Dans le LXC
docker ps | grep portainer
curl -I http://localhost:9000
```

---

## 🏗️ Stack technique

| Composant | Rôle |
|---|---|
| **discord.js v14** | Librairie Discord officielle |
| **better-sqlite3** | Base de données (sync, rapide) |
| **node-cron** | Tâches planifiées |
| **chartjs-node-canvas** | Génération de graphes |
| **dotenv** | Gestion des variables d'environnement |
| **Docker** | Conteneurisation |
| **Portainer** | Interface web Docker |
| **Watchtower** | Mises à jour automatiques |

---

## 📜 Licence

MIT — Utilisation libre, modification et distribution autorisées.

Voir [LICENSE](LICENSE) pour plus de détails.

---

## 🙏 Crédits

- [discord.js](https://discord.js.org) — Librairie Discord
- [better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — Base de données
- [node-cron](https://github.com/node-cron/node-cron) — Tâches planifiées
- [chartjs-node-canvas](https://github.com/SeanSobey/ChartjsNodeCanvas) — Graphes
- [Portainer](https://www.portainer.io) — Interface Docker
- [Watchtower](https://containrrr.dev/watchtower/) — Mises à jour auto

---

## 📞 Support

- **Serveur Discord** : [rejoindre](https://discord.gg/ton-invite)
- **Issues** : [GitHub Issues](https://github.com/ton-repo/issues)
- **Documentation** : ce README

---

<p align="center">
  <strong>🦓 Zebry-Tools</strong><br>
  Fait avec ❤️ pour la communauté Discord
</p>
