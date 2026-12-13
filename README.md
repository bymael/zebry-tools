# 🦓 Zebry-Tools

> Bot Discord complet de gestion de serveur : XP, invitations, statistiques, rôles automatiques, profils personnalisés, starboard, sondages, images de bienvenue, **alias de commandes personnalisés**, et bien plus.

[![Discord.js](https://img.shields.io/badge/discord.js-v14-5865F2?logo=discord&logoColor=white)](https://discord.js.org)
[![Node.js](https://img.shields.io/badge/node-%3E%3D20-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?logo=sqlite&logoColor=white)](https://sqlite.org)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

**Plus de 130 commandes** réparties dans **6 modules**, avec **9 tâches cron automatiques** et un **système d'alias de commandes**.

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
- [Dépannage](#-dépannage)

---

## ✨ Fonctionnalités

### 🎚️ Module Levels
- XP par message et par vocal
- Rôles automatiques par niveau (avec cumul optionnel)
- **Synchronisation automatique des rôles de niveau** (quotidien + commande `;synclevels`)
- Messages de passage de niveau personnalisables
- Leaderboard
- Cooldown configurable
- Gestion manuelle de l'XP (`add`, `remove`, `reset`, `resetall`)
- Rates XP configurables par salon

### 📨 Module Invitations
- Tracking précis des invitations (comparaison de cache)
- Rôles automatiques par nombre d'invitations
- Messages de join/leave personnalisables
- **Image de bienvenue style Koya** (avatar + nom + footer personnalisable)
- Invitations d'événement (bonus) séparées
- Leaderboard invitations et events
- Historique complet des joins/leaves
- **Safejoin** : ignore les arrivées/départs trop rapides (anti-raid)
- Fakelimit (ignorer les comptes trop récents)
- Reset au leave configurable (invites, events, XP)

### 📊 Module Statistiques
- Compteurs de salons en temps réel (membres, bots, boosts, etc.)
- Statistiques serveur / membre / salon
- Top membres les plus actifs (messages, vocal, invitations)
- Graphes d'évolution (Chart.js)
- **Rôles Star multi-rôles et multi-membres** :
  - Plusieurs rôles configurables par type (voc/msg) et période (jour/semaine)
  - Nombre de membres récompensés configurable par règle
  - Rôles autorisés / interdits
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
- **Permissions par serveur** (`;setperm`) : configure qui peut utiliser quelles commandes sur chaque serveur
- **Alias de commandes personnalisés** (`;customcommand`) : renommer n'importe quelle commande (en préfixe ET en slash) pour chaque serveur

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
   - **Reset Token** → copie le token
   - Active les **3 intents privilégiés** :
     - ✅ Presence Intent
     - ✅ Server Members Intent
     - ✅ Message Content Intent
4. Onglet **OAuth2 → General** → copie le **Client ID**
5. Onglet **OAuth2 → URL Generator** :
   - Scopes : `bot` + `applications.commands`
   - Permissions : `Administrator` (ou minimum : View Channels, Manage Roles, Manage Channels, Send Messages, Embed Links, Attach Files, Read Message History, Manage Messages, Add Reactions, Use External Emojis, Use Application Commands, Connect, Speak)
   - Copie l'URL générée et invite le bot sur ton serveur

#### 2. Cloner le projet

```bash
git clone https://github.com/bymael/zebry-tools.git
cd zebry-tools
```

#### 3. Configurer `.env`

```bash
cp .env.example .env
nano .env
```

```env
DISCORD_TOKEN=ton_token_ici
CLIENT_ID=ton_client_id
GUILD_ID=ton_serveur_de_test
MAIN_PREFIX=;
```

#### 4. Installer

```bash
npm install
```

#### 5. Déployer les slash commands

```bash
# Local (immédiat)
npm run deploy

# Global (production, ~1h)
npm run deploy:global
```

#### 6. Lancer

```bash
npm start
```

#### 7. Vérifier

```
[INFO] 🦓 Zebry-Tools connecté en tant que Zebry-Tools#1234
[INFO] ⏰ Démarrage des tâches cron...
[SUCCESS] ✅ Zebry-Tools est prêt.
```

Tape `;help` dans Discord.

---

### Méthode 2 — Docker

```bash
cp .env.example .env
nano .env
docker compose up -d
docker compose exec zebry-tools npm run deploy
docker compose logs -f
```

---

### Méthode 3 — Proxmox (multi-bots)

```bash
# Sur l'hôte Proxmox
bash create-bot-host.sh

# Puis
ssh root@<IP_DU_LXC>
cd /opt/bots
git clone https://github.com/bymael/zebry-tools.git zebry-tools
nano zebry-tools/.env

# Déploiement
cd zebry-tools
docker run --rm -v "$PWD":/app -w /app node:20 npm install
docker run --rm -v "$PWD":/app -w /app node:20 npm run deploy

# Lancement
cd /opt/bots
./manage.sh start
```

Gestion via Portainer : `http://<IP_DU_LXC>:9000`

---

## ⚙️ Configuration

### Variables `.env`

| Variable | Obligatoire | Description |
|---|---|---|
| `DISCORD_TOKEN` | ✅ | Token du bot |
| `CLIENT_ID` | ✅ | Application ID |
| `GUILD_ID` | ⚠️ | Serveur de test |
| `MAIN_PREFIX` | ❌ | Préfixe par défaut (défaut : `;`) |

### `src/config.js`

Tu peux modifier les couleurs, les valeurs d'XP, le nom du bot, etc.

### Permissions recommandées

Si tu ne veux pas donner `Administrator`, coche au minimum :
- View Channels, Manage Channels, Manage Roles, Manage Webhooks
- Create Invite, Change Nickname, Manage Nicknames, Moderate Members
- Send Messages, Send Messages in Threads, Embed Links, Attach Files
- Read Message History, Add Reactions, Use External Emojis, Manage Messages
- Use Application Commands
- Connect, Speak, Move Members

⚠️ Le rôle du bot doit être **au-dessus** de tous les rôles qu'il gère.

---

## 📁 Structure

```
zebry-tools/
├── .env
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── Dockerfile
├── docker-compose.yml
├── data.db
├── backups/
├── logs/
└── src/
    ├── index.js
    ├── deploy-commands.js
    ├── config.js
    ├── logger.js
    ├── database/
    │   ├── schema.sql
    │   └── db.js
    ├── handlers/
    │   ├── commandHandler.js         ← résolution des alias
    │   └── eventHandler.js
    ├── events/
    │   ├── ready.js
    │   ├── interactionCreate.js      ← résolution des alias
    │   ├── messageCreate.js          ← résolution des alias
    │   ├── voiceStateUpdate.js
    │   ├── guildMemberAdd.js
    │   ├── guildMemberRemove.js
    │   ├── guildMemberUpdate.js
    │   └── messageReactionAdd.js
    ├── modules/
    │   ├── levels/
    │   │   └── commands/
    │   │       ├── level.js
    │   │       ├── leaderboard.js
    │   │       ├── cooldown.js
    │   │       ├── rate.js
    │   │       ├── rolelevel.js
    │   │       ├── lvlmessage.js
    │   │       ├── xp.js
    │   │       ├── synclevels.js        ← synchronisation
    │   │       └── settingslevel.js
    │   ├── invites/
    │   │   └── commands/
    │   │       ├── invite.js
    │   │       ├── joinsetup.js
    │   │       ├── leavesetup.js
    │   │       ├── joinimage.js         ← image de bienvenue
    │   │       ├── safejoin.js          ← anti-raid
    │   │       ├── roleinvite.js
    │   │       ├── roleevent.js
    │   │       ├── manageinvite.js
    │   │       ├── manageevent.js
    │   │       ├── leavereset.js
    │   │       ├── listinvite.js
    │   │       ├── listjoin.js
    │   │       ├── listvanity.js
    │   │       ├── fakelimit.js
    │   │       └── settingsinvite.js
    │   ├── stats/
    │   │   └── commands/
    │   │       ├── compteur.js
    │   │       ├── stats.js
    │   │       ├── inactif.js
    │   │       ├── listbday.js
    │   │       ├── poll.js
    │   │       ├── roleancient.js
    │   │       ├── rolebadge.js
    │   │       ├── roleboost.js
    │   │       ├── rolevoc.js
    │   │       ├── rolebday.js
    │   │       ├── star.js              ← multi-rôles/membres
    │   │       ├── starboard.js
    │   │       ├── statembed.js
    │   │       ├── graph.js
    │   │       ├── settingsglobal.js
    │   │       └── resetallstats.js
    │   ├── server/
    │   │   └── commands/
    │   │       ├── ping.js
    │   │       ├── prefix.js
    │   │       ├── rep.js
    │   │       ├── managerep.js
    │   │       ├── badge.js
    │   │       ├── picart.js
    │   │       ├── profil.js
    │   │       ├── profilset.js
    │   │       ├── profilput.js
    │   │       ├── profilbadge.js
    │   │       ├── bday.js
    │   │       ├── prevnames.js
    │   │       ├── clearprevnames.js
    │   │       ├── public.js
    │   │       ├── resetserver.js
    │   │       ├── settingsephemeral.js
    │   │       └── settingsprofil.js
    │   ├── botcontrol/
    │   │   └── commands/
    │   │       ├── setname.js
    │   │       ├── setpic.js
    │   │       ├── setbanner.js
    │   │       ├── setprofil.js
    │   │       ├── theme.js
    │   │       ├── status.js
    │   │       ├── activity.js
    │   │       ├── removeactivity.js
    │   │       ├── owner.js
    │   │       ├── unowner.js
    │   │       ├── clearowners.js
    │   │       ├── wl.js
    │   │       ├── server.js
    │   │       ├── mode.js
    │   │       ├── mainprefix.js
    │   │       ├── mybots.js
    │   │       ├── changelog.js
    │   │       ├── helptype.js
    │   │       ├── autoupdate.js
    │   │       ├── updatebot.js
    │   │       ├── setperm.js           ← permissions serveur
    │   │       └── customcommand.js     ← alias de commandes
    │   └── public/
    │       └── commands/
    │           ├── help.js
    │           ├── zebry.js
    │           └── replb.js
    ├── tasks/
    │   ├── index.js
    │   ├── birthdays.js
    │   ├── ancientRoles.js
    │   ├── boostRoles.js
    │   ├── badgeRoles.js
    │   ├── starRoles.js                 ← multi-rôles/membres
    │   ├── levelsSync.js                ← synchronisation auto
    │   ├── counters.js
    │   └── cleanup.js
    └── utils/
        ├── counters.js
        ├── embeds.js
        ├── permissions.js
        ├── time.js
        ├── flags.js
        └── welcomeImage.js
```

---

## 🎮 Commandes

Préfixe par défaut : `;` (configurable par serveur).

> **💡 Nouveau : les alias de commandes**
> Chaque serveur peut renommer n'importe quelle commande avec `;customcommand rename <commande> <nouveau_nom>`, ou créer des raccourcis avec `;customcommand add <alias> <commande>`. Les alias fonctionnent **en préfixe ET en slash**.

### 🎚️ Levels

| Commande | Description |
|---|---|
| `;level [membre]` | Niveau d'un membre |
| `;leaderboard level` | Classement des niveaux |
| `;cooldown <temps>` | Cooldown XP |
| `;rate level/message/voc/mute` | Rates XP |
| `;rolelevel add/del/cumul/list` | Rôles de niveau |
| `;lvlmessage on/off/set` | Messages de niveau |
| `;xp add/remove/reset/resetall` | Gestion XP |
| `;synclevels` | Synchronise les rôles de niveau |
| `;settingslevel` | Paramètres |

### 📨 Invitations

| Commande | Description |
|---|---|
| `;invite [membre]` | Invitations d'un membre |
| `;leaderboard invite/event` | Classements |
| `;joinsetup channel/message/embed` | Config join |
| `;leavesetup channel/message/embed` | Config leave |
| `;joinimage footer/background/on/off` | Image de bienvenue style Koya |
| `;safejoin <secondes>` | Anti-raid |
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
| `;star on/off/roles/allow/deny` | Rôles Star multi-rôles/membres |
| `;starboard channel/threshold/off` | Starboard |
| `;statembed` | Embed de stats |
| `;graph` | Graphe |
| `;settingsglobal` | Paramètres |
| `;resetallstats` | Reset stats |

### 🛠️ Gestion serveur

| Commande | Description |
|---|---|
| `;ping` | Latence |
| `;prefix <prefix>` | Préfixe |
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
| `;setpic <url>` | Avatar |
| `;setbanner <url>` | Bannière |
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
| `;setperm add/del/list` | Permissions par serveur |
| `;customcommand add/rename/del/list` | **Alias de commandes** |

### 👤 Public

| Commande | Description |
|---|---|
| `;help [module]` | Aide interactive |
| `;zebry` | Serveur support |
| `;replb` | Classement réputation |

---

### 🔧 Exemples d'alias

```bash
# Créer un alias raccourci
;customcommand add b ;level

# Renommer complètement une commande
;customcommand rename help aide

# Voir tous les alias
;customcommand list

# Supprimer un alias
;customcommand del b
```

Après `;customcommand rename help aide`, la commande `;aide` fonctionne exactement comme `;help`, et `/aide` fonctionne aussi (si enregistrée en slash). La commande originale `;help` reste toujours disponible.

---

## ⏰ Tâches automatiques (cron)

| Tâche | Fréquence | Rôle |
|---|---|---|
| Anniversaires | 00:05 quotidien | Donne le rôle bday |
| Rôles ancienneté | Toutes les heures | Rôles selon l'ancienneté |
| Rôles boost | Toutes les 30 min | Rôles selon le boost |
| Rôles badge | Toutes les 6h | Rôles selon les flags Discord |
| Rôles Star (jour) | 00:10 quotidien | Récompense les N membres les plus actifs du jour |
| Rôles Star (semaine) | Lundi 00:15 | Récompense les N membres les plus actifs de la semaine |
| Compteurs | Toutes les 10 min | Met à jour les salons compteurs |
| Sync niveaux | 04:00 quotidien | Synchronise les rôles de niveau |
| Nettoyage + backup | 03:00 quotidien | Nettoie la DB + backup `data.db` |

---

## 📝 Logs

Système rotatif (5 Mo max, 7 fichiers conservés).

```
logs/
├── combined.log
├── error.log
└── *.log.YYYY-MM-DD
```

```bash
tail -f logs/combined.log
docker compose logs -f zebry-tools
```

---

## 💾 Sauvegardes

**Manuelle :** `cp data.db data.db.backup`
**Automatique :** backup quotidien à 3h dans `./backups/`, rétention 30 jours
**Restaurer :** `cp backups/data-2024-01-15.db data.db`
**Proxmox :** backup quotidien du LXC via l'interface Proxmox

---

## 🐛 Dépannage

### `TokenInvalid`
→ Recopie le token depuis le portail Discord.

### `Used disallowed intents`
→ Active Presence, Members, MessageContent sur le portail.

### `Missing Permissions`
→ Le rôle du bot doit être **au-dessus** des rôles gérés.

### `SQLITE_BUSY`
→ `pkill node` ou `docker compose restart zebry-tools`.

### `better-sqlite3` ne compile pas
```bash
sudo apt install build-essential python3
npm rebuild better-sqlite3
```

### Les slash commands n'apparaissent pas
→ `npm run deploy` (local) ou attends 1h (global).

### Alias non reconnu
→ Vérifie que l'alias existe : `;customcommand list`. Il est propre à chaque serveur.

---

## 🏗️ Stack technique

| Composant | Rôle |
|---|---|
| **discord.js v14** | Librairie Discord |
| **better-sqlite3** | Base de données |
| **node-cron** | Tâches planifiées |
| **chartjs-node-canvas** | Graphes |
| **canvas** | Génération d'images |
| **dotenv** | Variables d'environnement |
| **Docker / Portainer / Watchtower** | Production |

---

## 📜 Licence

MIT — Voir [LICENSE](LICENSE).

---

<p align="center">
  <strong>🦓 Zebry-Tools</strong><br>
  Fait avec ❤️ pour la communauté Discord
</p>
