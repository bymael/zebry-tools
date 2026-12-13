import { EmbedBuilder } from 'discord.js';
import { config } from '../config.js';

/**
 * Embed de succès (vert).
 */
export function successEmbed(text) {
  return new EmbedBuilder()
    .setColor(config.colors.success)
    .setDescription(`✅ ${text}`);
}

/**
 * Embed d'erreur (rouge).
 */
export function errorEmbed(text) {
  return new EmbedBuilder()
    .setColor(config.colors.error)
    .setDescription(`❌ ${text}`);
}

/**
 * Embed d'avertissement (jaune).
 */
export function warningEmbed(text) {
  return new EmbedBuilder()
    .setColor(config.colors.warning)
    .setDescription(`⚠️ ${text}`);
}

/**
 * Embed d'information (couleur primaire).
 */
export function infoEmbed(title, text) {
  return new EmbedBuilder()
    .setColor(config.colors.primary)
    .setTitle(title)
    .setDescription(text);
}

/**
 * Embed générique avec titre + description + couleur custom.
 */
export function customEmbed({ title, description, color, fields, footer, thumbnail, image }) {
  const embed = new EmbedBuilder()
    .setColor(color || config.colors.primary)
    .setTimestamp();

  if (title) embed.setTitle(title);
  if (description) embed.setDescription(description);
  if (fields) embed.addFields(fields);
  if (footer) embed.setFooter({ text: footer });
  if (thumbnail) embed.setThumbnail(thumbnail);
  if (image) embed.setImage(image);

  return embed;
}