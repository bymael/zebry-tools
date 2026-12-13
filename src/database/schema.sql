-- ─────────────────────────────────────────────────────────────
-- Schéma SQL complet de Zebry-Tools
-- ─────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS guilds (
  id TEXT PRIMARY KEY,
  prefix TEXT DEFAULT ';',
  mode TEXT DEFAULT 'hybrid',
  join_channel TEXT,
  join_message TEXT DEFAULT 'Bienvenue {user} sur {server} !',
  join_embed INTEGER DEFAULT 0,
  join_footer_user TEXT,
  join_background TEXT,
  join_image_enabled INTEGER DEFAULT 1,
  leave_channel TEXT,
  leave_message TEXT DEFAULT 'Au revoir {user}...',
  leave_embed INTEGER DEFAULT 0,
  starboard_channel TEXT,
  starboard_threshold INTEGER DEFAULT 3,
  level_cooldown INTEGER DEFAULT 60,
  lvlmessage_enabled INTEGER DEFAULT 0,
  lvlmessage_channel TEXT,
  lvlmessage_message TEXT DEFAULT '🎉 {user} passe au niveau **{level}** !',
  theme TEXT DEFAULT '#8B5CF6',
  fakelimit INTEGER DEFAULT 0,
  safejoin_seconds INTEGER DEFAULT 0,
  leavereset_invite INTEGER DEFAULT 0,
  leavereset_event INTEGER DEFAULT 0,
  leavereset_xp INTEGER DEFAULT 0,
  role_invite_cumul INTEGER DEFAULT 0,
  role_level_cumul INTEGER DEFAULT 0,
  role_ancient_cumul INTEGER DEFAULT 0,
  role_boost_cumul INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS users (
  guild_id TEXT,
  user_id TEXT,
  xp INTEGER DEFAULT 0,
  level INTEGER DEFAULT 0,
  messages INTEGER DEFAULT 0,
  voice_seconds INTEGER DEFAULT 0,
  reputation INTEGER DEFAULT 0,
  birthday TEXT,
  last_message_at INTEGER DEFAULT 0,
  PRIMARY KEY (guild_id, user_id)
);

CREATE TABLE IF NOT EXISTS invites (
  guild_id TEXT,
  user_id TEXT,
  normal INTEGER DEFAULT 0,
  bonus INTEGER DEFAULT 0,
  event INTEGER DEFAULT 0,
  PRIMARY KEY (guild_id, user_id)
);

CREATE TABLE IF NOT EXISTS invite_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT,
  member_id TEXT,
  inviter_id TEXT,
  code TEXT,
  joined_at INTEGER,
  left_at INTEGER
);

CREATE TABLE IF NOT EXISTS member_joins (
  guild_id TEXT,
  user_id TEXT,
  joined_at INTEGER,
  PRIMARY KEY (guild_id, user_id)
);

CREATE TABLE IF NOT EXISTS level_roles (
  guild_id TEXT,
  role_id TEXT,
  level INTEGER,
  PRIMARY KEY (guild_id, role_id)
);

CREATE TABLE IF NOT EXISTS invite_roles (
  guild_id TEXT,
  role_id TEXT,
  invites INTEGER,
  PRIMARY KEY (guild_id, role_id)
);

CREATE TABLE IF NOT EXISTS event_roles (
  guild_id TEXT,
  role_id TEXT,
  events INTEGER,
  PRIMARY KEY (guild_id, role_id)
);

CREATE TABLE IF NOT EXISTS ancient_roles (
  guild_id TEXT,
  role_id TEXT,
  days INTEGER,
  PRIMARY KEY (guild_id, role_id)
);

CREATE TABLE IF NOT EXISTS boost_roles (
  guild_id TEXT,
  role_id TEXT,
  minutes INTEGER,
  PRIMARY KEY (guild_id, role_id)
);

CREATE TABLE IF NOT EXISTS badge_roles (
  guild_id TEXT,
  role_id TEXT,
  badge TEXT,
  PRIMARY KEY (guild_id, role_id)
);

CREATE TABLE IF NOT EXISTS counters (
  guild_id TEXT,
  channel_id TEXT,
  type TEXT,
  base_name TEXT,
  PRIMARY KEY (guild_id, channel_id, type)
);

CREATE TABLE IF NOT EXISTS owners (
  user_id TEXT PRIMARY KEY,
  added_at INTEGER
);

CREATE TABLE IF NOT EXISTS whitelist (
  guild_id TEXT PRIMARY KEY
);

CREATE TABLE IF NOT EXISTS prevnames (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT,
  guild_id TEXT,
  old_name TEXT,
  changed_at INTEGER
);

CREATE TABLE IF NOT EXISTS starboard_messages (
  guild_id TEXT,
  original_id TEXT,
  starboard_id TEXT,
  stars INTEGER DEFAULT 0,
  PRIMARY KEY (guild_id, original_id)
);

CREATE TABLE IF NOT EXISTS profiles (
  guild_id TEXT,
  user_id TEXT,
  field TEXT,
  value TEXT,
  PRIMARY KEY (guild_id, user_id, field)
);

CREATE TABLE IF NOT EXISTS public_commands (
  guild_id TEXT,
  channel_id TEXT,
  allowed INTEGER,
  PRIMARY KEY (guild_id, channel_id)
);

CREATE TABLE IF NOT EXISTS polls (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  guild_id TEXT,
  channel_id TEXT,
  message_id TEXT,
  question TEXT,
  options TEXT,
  created_at INTEGER
);

CREATE TABLE IF NOT EXISTS star_settings (
  guild_id TEXT,
  type TEXT,
  period TEXT,
  role_id TEXT,
  max_members INTEGER DEFAULT 1,
  PRIMARY KEY (guild_id, type, period, role_id)
);

CREATE TABLE IF NOT EXISTS star_allow (
  guild_id TEXT,
  role_id TEXT,
  allowed INTEGER,
  PRIMARY KEY (guild_id, role_id)
);

CREATE TABLE IF NOT EXISTS guild_permissions (
  guild_id TEXT,
  permission TEXT,
  role_id TEXT,
  PRIMARY KEY (guild_id, permission, role_id)
);

-- ─────────────────────────────────────────────────────────────
-- NOUVEAU : alias de commandes personnalisés par serveur
-- ─────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS command_aliases (
  guild_id TEXT,
  alias TEXT,
  original_name TEXT,
  created_by TEXT,
  created_at INTEGER,
  PRIMARY KEY (guild_id, alias)
);