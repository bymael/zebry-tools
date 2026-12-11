import db from '../database/db.js';

/**
 * Vérifie si un utilisateur est owner du bot (table `owners`).
 */
export function isOwner(userId) {
  if (!userId) return false;
  return !!db.prepare('SELECT 1 FROM owners WHERE user_id = ?').get(userId);
}

/**
 * Vérifie si un membre a la permission Administrateur.
 */
export function isAdmin(member) {
  if (!member) return false;
  return member.permissions?.has('Administrator') ?? false;
}

/**
 * Vérifie si un membre a la permission Gérer le serveur.
 */
export function isManager(member) {
  if (!member) return false;
  return member.permissions?.has('ManageGuild') ?? false;
}

/**
 * Vérifie si un membre a une permission spécifique.
 */
export function hasPermission(member, permission) {
  if (!member) return false;
  return member.permissions?.has(permission) ?? false;
}

/**
 * Vérifie si le bot peut interagir avec un rôle
 * (le rôle du bot doit être au-dessus du rôle cible).
 */
export function canManageRole(guild, roleId) {
  const me = guild.members.me;
  if (!me) return false;
  const role = guild.roles.cache.get(roleId);
  if (!role) return false;
  return me.roles.highest.position > role.position;
}

/**
 * Vérifie si un serveur est whitelisté (table `whitelist`).
 * Si la whitelist est vide, tous les serveurs sont autorisés.
 */
export function isWhitelisted(guildId) {
  const count = db.prepare('SELECT COUNT(*) as c FROM whitelist').get().c;
  if (count === 0) return true; // whitelist vide = tout autorisé
  return !!db.prepare('SELECT 1 FROM whitelist WHERE guild_id = ?').get(guildId);
}

/**
 * Retourne le niveau de permission d'un membre :
 * - 3 : owner du bot
 * - 2 : administrateur du serveur
 * - 1 : gérer le serveur
 * - 0 : membre normal
 */
export function getPermissionLevel(member, userId) {
  if (isOwner(userId)) return 3;
  if (isAdmin(member)) return 2;
  if (isManager(member)) return 1;
  return 0;
}