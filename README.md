\# 🦓 Zebry-Tools



Bot Discord complet de gestion de serveur : XP, invitations, statistiques, rôles automatiques, profils personnalisés, starboard, sondages, et bien plus.



Plus de \*\*130 commandes\*\* réparties dans \*\*6 modules\*\*, avec \*\*8 tâches cron\*\* automatiques.



\---



\## 📋 Sommaire



\- \[Fonctionnalités](#-fonctionnalités)

\- \[Prérequis](#-prérequis)

\- \[Installation rapide](#-installation-rapide)

\- \[Configuration](#-configuration)

\- \[Structure du projet](#-structure-du-projet)

\- \[Commandes disponibles](#-commandes-disponibles)

\- \[Déploiement en production](#-déploiement-en-production)

\- \[Sauvegarde](#-sauvegarde)

\- \[Dépannage](#-dépannage)

\- \[Licence](#-licence)



\---



\## ✨ Fonctionnalités



\### 🎚️ Levels

\- XP par message et par vocal

\- Rôles automatiques par niveau

\- Messages de passage de niveau personnalisables

\- Leaderboard

\- Cooldown configurable

\- Gestion manuelle de l'XP



\### 📨 Invitations

\- Tracking précis des invitations (comparaison de cache)

\- Rôles automatiques par nombre d'invitations

\- Messages de join/leave personnalisables

\- Invitations d'événement (bonus)

\- Leaderboard

\- Historique des joins/leaves

\- Fakelimit (ignorer les comptes récents)



\### 📊 Statistiques

\- Compteurs de salons en temps réel (membres, bots, boosts, etc.)

\- Statistiques serveur / membre / salon

\- Top membres les plus actifs (messages, vocal, invitations)

\- Graphes d'évolution (Chart.js)

\- Rôles star (jour/semaine, voc/msg)

\- Starboard

\- Liste des inactifs

\- Membres inactifs depuis X temps



\### 🛠️ Gestion serveur

\- Profils personnalisés (champs custom)

\- Système de réputation

\- Anniversaires avec rôle automatique

\- Rôles de badge (staff, partner, hype squad, etc.)

\- Historique des pseudos

\- Picart (compilation d'avatars)

\- Commandes publiques (salons autorisés)

\- Réinitialisation serveur



\### 🤖 Contrôle du bot

\- Statut, activité, nom, avatar, bannière

\- Système d'owners

\- Whitelist de serveurs

\- Gestion multi-serveurs

\- Changement de préfixe

\- Mode text/slash/hybrid

\- Thème des embeds



\### 👤 Commandes publiques

\- `;help` avec menu interactif

\- `;profil` et `;profil-set`

\- `;rep` (réputation)

\- `;bday` (anniversaire)

\- `;prevnames`

\- `;zebry` (serveur support)



\---



\## 🔧 Prérequis



\- \*\*Node.js 20+\*\* (\[télécharger](https://nodejs.org))

\- \*\*npm\*\* (inclus avec Node.js)

\- Un \*\*compte Discord\*\* avec accès au \[portail développeur](https://discord.com/developers/applications)

\- (Optionnel) \*\*Docker\*\* et \*\*Docker Compose\*\* pour le déploiement



\---



\## 🚀 Installation rapide



\### 1. Cloner ou créer le projet



```bash

mkdir zebry-tools \&\& cd zebry-tools

\# Copie tous les fichiers dans la structure ci-dessous

```



\### 2. Créer le bot sur Discord



1\. Va sur https://discord.com/developers/applications

2\. \*\*New Application\*\* → nomme-le "Zebry-Tools"

3\. Onglet \*\*Bot\*\* :

&#x20;  - \*\*Reset Token\*\* → copie le token

&#x20;  - Active les 3 intents :

&#x20;    - ✅ Presence Intent

&#x20;    - ✅ Server Members Intent

&#x20;    - ✅ Message Content Intent

4\. Onglet \*\*OAuth2\*\* → copie le \*\*Client ID\*\*

5\. Onglet \*\*OAuth2 → URL Generator\*\* :

&#x20;  - Scopes : `bot`, `applications.commands`

&#x20;  - Permissions : `Administrator` (recommandé)

&#x20;  - Copie l'URL générée et invite le bot sur ton serveur



\### 3. Configurer `.env`



```env

DISCORD\_TOKEN=ton\_token\_ici

CLIENT\_ID=ton\_client\_id

GUILD\_ID=ton\_serveur\_de\_test

MAIN\_PREFIX=;

```



\### 4. Installer



```bash

npm install

```



\### 5. Déployer les slash commands



```bash

npm run deploy

```



\### 6. Lancer



```bash

npm start

```



Le bot est en ligne. Tape `;help` dans Discord pour tester.



\---



\## ⚙️ Configuration



\### Variables d'environnement (`.env`)



| Variable | Obligatoire | Description |

|---|---|---|

| `DISCORD\_TOKEN` | ✅ | Token du bot |

| `CLIENT\_ID` | ✅ | ID de l'application |

| `GUILD\_ID` | ⚠️ | Serveur de test pour déploiement local |

| `MAIN\_PREFIX` | ❌ | Préfixe par défaut (défaut : `;`) |



\### Config (`src/config.js`)



Tu peux modifier :

\- Les couleurs des embeds

\- Les valeurs d'XP (min/max par message, XP par minute vocale)

\- Le nom du bot

\- L'exposant de la courbe d'XP



\---



\## 📁 Structure du projet



```

zebry-tools/

├── .env                    # Variables sensibles (non versionné)

├── .gitignore

├── package.json

├── README.md

├── INSTALLATION.txt

├── Dockerfile

├── docker-compose.yml

├── data.db                 # SQLite (généré auto)

├── backups/                # Sauvegardes auto

├── logs/                   # Logs rotatifs

└── src/

&#x20;   ├── index.js            # Point d'entrée

&#x20;   ├── deploy-commands.js  # Déploiement des slash

&#x20;   ├── config.js

&#x20;   ├── logger.js           # Système de logs

&#x20;   ├── database/

&#x20;   │   ├── schema.sql

&#x20;   │   └── db.js

&#x20;   ├── handlers/

&#x20;   │   ├── commandHandler.js

&#x20;   │   └── eventHandler.js

&#x20;   ├── events/

&#x20;   │   ├── ready.js

&#x20;   │   ├── interactionCreate.js

&#x20;   │   ├── messageCreate.js

&#x20;   │   ├── voiceStateUpdate.js

&#x20;   │   ├── guildMemberAdd.js

&#x20;   │   ├── guildMemberRemove.js

&#x20;   │   ├── guildMemberUpdate.js

&#x20;   │   └── messageReactionAdd.js

&#x20;   ├── modules/

&#x20;   │   ├── levels/

&#x20;   │   │   └── commands/

&#x20;   │   │       ├── level.js

&#x20;   │   │       ├── leaderboard.js

&#x20;   │   │       ├── cooldown.js

&#x20;   │   │       ├── rate.js

&#x20;   │   │       ├── rolelevel.js

&#x20;   │   │       ├── lvlmessage.js

&#x20;   │   │       ├── xp.js

&#x20;   │   │       └── settingslevel.js

&#x20;   │   ├── invites/

&#x20;   │   │   └── commands/

&#x20;   │   │       ├── invite.js

&#x20;   │   │       ├── joinsetup.js

&#x20;   │   │       ├── leavesetup.js

&#x20;   │   │       ├── roleinvite.js

&#x20;   │   │       ├── roleevent.js

&#x20;   │   │       ├── manageinvite.js

&#x20;   │   │       ├── manageevent.js

&#x20;   │   │       ├── leavereset.js

&#x20;   │   │       ├── listinvite.js

&#x20;   │   │       ├── listjoin.js

&#x20;   │   │       ├── listvanity.js

&#x20;   │   │       ├── fakelimit.js

&#x20;   │   │       └── settingsinvite.js

&#x20;   │   ├── stats/

&#x20;   │   │   └── commands/

&#x20;   │   │       ├── compteur.js

&#x20;   │   │       ├── stats.js

&#x20;   │   │       ├── inactif.js

&#x20;   │   │       ├── listbday.js

&#x20;   │   │       ├── poll.js

&#x20;   │   │       ├── roleancient.js

&#x20;   │   │       ├── rolebadge.js

&#x20;   │   │       ├── roleboost.js

&#x20;   │   │       ├── rolevoc.js

&#x20;   │   │       ├── rolebday.js

&#x20;   │   │       ├── star.js

&#x20;   │   │       ├── starboard.js

&#x20;   │   │       ├── statembed.js

&#x20;   │   │       ├── graph.js

&#x20;   │   │       ├── settingsglobal.js

&#x20;   │   │       └── resetallstats.js

&#x20;   │   ├── server/

&#x20;   │   │   └── commands/

&#x20;   │   │       ├── ping.js

&#x20;   │   │       ├── prefix.js

&#x20;   │   │       ├── rep.js

&#x20;   │   │       ├── managerep.js

&#x20;   │   │       ├── badge.js

&#x20;   │   │       ├── picart.js

&#x20;   │   │       ├── profil.js

&#x20;   │   │       ├── profilset.js

&#x20;   │   │       ├── profilput.js

&#x20;   │   │       ├── profilbadge.js

&#x20;   │   │       ├── bday.js

&#x20;   │   │       ├── prevnames.js

&#x20;   │   │       ├── clearprevnames.js

&#x20;   │   │       ├── public.js

&#x20;   │   │       ├── resetserver.js

&#x20;   │   │       ├── settingsephemeral.js

&#x20;   │   │       └── settingsprofil.js

&#x20;   │   ├── botcontrol/

&#x20;   │   │   └── commands/

&#x20;   │   │       ├── setname.js

&#x20;   │   │       ├── setpic.js

&#x20;   │   │       ├── setbanner.js

&#x20;   │   │       ├── setprofil.js

&#x20;   │   │       ├── theme.js

&#x20;   │   │       ├── status.js

&#x20;   │   │       ├── activity.js

&#x20;   │   │       ├── removeactivity.js

&#x20;   │   │       ├── owner.js

&#x20;   │   │       ├── unowner.js

&#x20;   │   │       ├── clearowners.js

&#x20;   │   │       ├── wl.js

&#x20;   │   │       ├── server.js

&#x20;   │   │       ├── mode.js

&#x20;   │   │       ├── mainprefix.js

&#x20;   │   │       ├── mybots.js

&#x20;   │   │       ├── changelog.js

&#x20;   │   │       ├── helptype.js

&#x20;   │   │       ├── autoupdate.js

&#x20;   │   │       └── updatebot.js

&#x20;   │   └── public/

&#x20;   │       └── commands/

&#x20;   │           ├── help.js

&#x20;   │           ├── zebry.js

&#x20;   │           └── replb.js

&#x20;   ├── tasks/

&#x20;   │   ├── index.js

&#x20;   │   ├── birthdays.js

&#x20;   │   ├── ancientRoles.js

&#x20;   │   ├── boostRoles.js

&#x20;   │   ├── badgeRoles.js

&#x20;   │   ├── starRoles.js

&#x20;   │   ├── counters.js

&#x20;   │   └── cleanup.js

&#x20;   └── utils/

&#x20;       ├── counters.js

&#x20;       ├── embeds.js

&#x20;       ├── permissions.js

&#x20;       ├── time.js

&#x20;       └── flags.js

```



\---



\## 🎮 Commandes disponibles



\### 🎚️ Levels

| Commande | Description |

|---|---|

| `;level \[membre]` | Affiche le niveau |

| `;leaderboard level` | Classement des niveaux |

| `;cooldown <temps>` | Cooldown XP |

| `;rate level/message/voc/mute` | Rates XP |

| `;rolelevel add/del/cumul/list` | Rôles de niveau |

| `;lvlmessage on/off/set` | Messages de niveau |

| `;xp add/remove/reset/resetall` | Gestion XP |

| `;settingslevel` | Paramètres du module |



\### 📨 Invitations

| Commande | Description |

|---|---|

| `;invite \[membre]` | Invitations d'un membre |

| `;leaderboard invite/event` | Classements |

| `;joinsetup channel/message/embed` | Config join |

| `;leavesetup channel/message/embed` | Config leave |

| `;roleinvite add/del/cumul/list` | Rôles d'invite |

| `;roleevent add/del/list` | Rôles d'event |

| `;manageinvite add/del/reset/resetall` | Gestion manuelle |

| `;manageevent add/del/reset/resetall` | Gestion events |

| `;leavereset invite/event/xp` | Reset au leave |

| `;listinvite` `;listjoin` `;listvanity` | Listes |

| `;fakelimit <jours>` | Ignore les comptes récents |

| `;settingsinvite` | Paramètres |



\### 📊 Statistiques

| Commande | Description |

|---|---|

| `;compteur add/del/list` | Salons compteurs |

| `;stats server/user/channel/best` | Statistiques |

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



\### 🛠️ Gestion serveur

| Commande | Description |

|---|---|

| `;ping` | Latence |

| `;prefix <prefix>` | Préfixe du serveur |

| `;rep <membre>` | +1 réputation |

| `;managerep add/del` | Gestion réputation |

| `;badge <emoji>` | Liste avec badge |

| `;picart` | Compile les avatars |

| `;profil \[membre]` | Profil |

| `;profilset <champ> <valeur>` | Modifie son profil |

| `;profilput <membre> <champ> <valeur>` | Modifie un profil |

| `;profilbadge <cible> <emoji>` | Badge de profil |

| `;bday <JJ/MM>` | Anniversaire |

| `;prevnames \[membre]` | Anciens pseudos |

| `;clearprevnames` | Supprime l'historique |

| `;public allow/deny` | Commandes publiques |

| `;resetserver` | Reset serveur |

| `;settingsephemeral` | Commandes invisibles |

| `;settingsprofil` | Champs de profil |



\### 🤖 Contrôle du bot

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

| `;owner \[membre]` | Ajoute/liste les owners |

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



\### 👤 Public

| Commande | Description |

|---|---|

| `;help \[module]` | Aide |

| `;zebry` | Serveur support |

| `;replb` | Classement réputation |



\---



\## 🌐 Déploiement en production



\### Avec Docker (recommandé)



```bash

\# 1. Configurer .env

cp .env.example .env

\# Éditer .env avec tes vraies valeurs



\# 2. Lancer

docker-compose up -d



\# 3. Voir les logs

docker-compose logs -f



\# 4. Arrêter

docker-compose down

```



\### Sans Docker (VPS)



```bash

\# Installer Node.js 20

curl -fsSL https://deb.nodesource.com/setup\_20.x | sudo -E bash -

sudo apt install -y nodejs



\# Cloner le projet

git clone <ton-repo> zebry-tools

cd zebry-tools



\# Installer

npm install



\# Déployer

npm run deploy:global



\# Lancer avec PM2 (redémarre auto)

npm install -g pm2

pm2 start src/index.js --name zebry-tools

pm2 save

pm2 startup

```



\---



\## 💾 Sauvegarde



\### Manuelle



```bash

cp data.db data.db.backup

```



\### Automatique



La tâche `cleanup.js` fait un backup quotidien à 3h dans `./backups/`, avec 30 jours de rétention.



\### Restaurer



```bash

\# Arrêter le bot

pm2 stop zebry-tools   # ou docker-compose down



\# Restaurer

cp backups/data-2024-01-15.db data.db



\# Relancer

pm2 start zebry-tools  # ou docker-compose up -d

```



\---



\## 🐛 Dépannage



\### Le bot ne démarre pas



```bash

\# Vérifier les logs

cat logs/error.log

cat logs/combined.log

```



\### "Used disallowed intents"



→ Active les 3 intents sur le portail Discord (Presence, Members, MessageContent)



\### "Missing Permissions"



→ Vérifie que le rôle du bot est \*\*au-dessus\*\* des rôles qu'il doit gérer



\### "SQLITE\_BUSY"



→ Tue les autres processus : `pkill node`



\### better-sqlite3 ne compile pas



```bash

\# Linux

sudo apt install build-essential python3

npm rebuild better-sqlite3



\# Windows

npm install --global windows-build-tools

npm rebuild better-sqlite3

```



\### Slash commands ne s'affichent pas



→ Attends 1h (propagation globale) ou utilise `npm run deploy` (local, immédiat)



\### data.db ne se crée pas



→ Vérifie les droits : `chmod 755 .` puis relance



\---



\## 📜 Licence



MIT — Utilisation libre, modification et distribution autorisées.



\---



\## 🙏 Crédits



\- \[discord.js](https://discord.js.org) — Librairie Discord

\- \[better-sqlite3](https://github.com/WiseLibs/better-sqlite3) — Base de données

\- \[node-cron](https://github.com/node-cron/node-cron) — Tâches planifiées

\- \[chartjs-node-canvas](https://github.com/SeanSobey/ChartjsNodeCanvas) — Graphes

