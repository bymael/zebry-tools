import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed } from '../../../utils/embeds.js';

export default {
  name: 'rolebday',
  description: 'Définit le rôle d\'anniversaire',
  data: new SlashCommandBuilder()
    .setName('rolebday')
    .setDescription('Définit le rôle d\'anniversaire')
    .addRoleOption(o => o.setName('role').setDescription('Rôle').setRequired(true)),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const role = isSlash ? ctx.options.getRole('role') : ctx.guild.roles.cache.get(args[0]?.replace(/\D/g, ''));
    db.prepare('INSERT OR REPLACE INTO badge_roles (guild_id, role_id, badge) VALUES (?, ?, ?)').run(ctx.guild.id, role.id, 'birthday');
    isSlash ? ctx.reply({ embeds: [successEmbed(`Rôle d'anniversaire : ${role.name}.`)] }) : ctx.reply({ embeds: [successEmbed(`Rôle d'anniversaire : ${role.name}.`)] });
  },
};