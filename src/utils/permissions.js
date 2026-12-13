import db from '../database/db.js';

export function isOwner(userId) {
  if (!userId) return false;
  return !!db.prepare('SELECT 1 FROM owners WHERE user_id = ?').get(userId);
}

export function isAdmin(member) {
  if (!member) return false;
  return member.permissions?.has('Administrator') ?? false;
}

export function isManager(member) {
  if (!member) return false;
  return member.permissions?.has('ManageGuild') ?? false;
}

export function hasPermission(member, permission) {
  if (!member) return false;
  return member.permissions?.has(permission) ?? false;
}

export function canManageRole(guild, roleId) {
  const me = guild.members.me;
  if (!me) return false;
  const role = guild.roles.cache.get(roleId);
  if (!role) return false;
  return me.roles.highest.position > role.position;
}

export function isWhitelisted(guildId) {
  const count = db.prepare('SELECT COUNT(*) as c FROM whitelist').get().c;
  if (count === 0) return true;
  return !!db.prepare('SELECT 1 FROM whitelist WHERE guild_id = ?').get(guildId);
}

export function hasGuildPermission(member, permission) {
  if (!member) return false;
  const roleIds = member.roles.cache.map(r => r.id);
  if (!roleIds.length) return false;
  const placeholders = roleIds.map(() => '?').join(',');
  const row = db.prepare(`
    SELECT 1 FROM guild_permissions
    WHERE guild_id = ? AND permission = ? AND role_id IN (${placeholders})
  `).get(member.guild.id, permission, ...roleIds);
  return !!row;
}

export function getPermissionLevel(member, userId) {
  if (isOwner(userId)) return 3;
  if (isAdmin(member)) return 2;
  if (isManager(member)) return 1;
  return 0;
}