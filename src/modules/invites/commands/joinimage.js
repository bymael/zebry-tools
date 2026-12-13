import { SlashCommandBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { successEmbed, errorEmbed } from '../../../utils/embeds.js';
import { isAdmin } from '../../../utils/permissions.js';

export default {
  name: 'joinimage',
  description: 'Configure l\'image de bienvenue (style Koya)',
  data: new SlashCommandBuilder()
    .setName('joinimage')
    .setDescription('Configure l\'image de bienvenue')
    .addSubcommand(s => s
      .setName('footer')
      .setDescription('Définit l\'utilisateur dont l\'avatar apparaîtra dans le footer')
      .addUserOption(o => o.setName('membre').setDescription('Membre').setRequired(true)))
    .addSubcommand(s => s
      .setName('background')
      .setDescription('Définit l\'image de fond')
      .addStringOption(o => o.setName('url').setDescription('URL de l\'image').setRequired(true)))
    .addSubcommand(s => s.setName('on').setDescription('Active l\'image de bienvenue'))
    .addSubcommand(s => s.setName('off').setDescription('Désactive l\'image de bienvenue')),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isAdmin(ctx.member)) {
      const e = errorEmbed('Administrateur requis.');
      return isSlash ? ctx.reply({ embeds: [e], ephemeral: true }) : ctx.reply({ embeds: [e] });
    }

    const sub = isSlash ? ctx.options.getSubcommand() : args[0];
    const guildId = ctx.guild.id;

    if (sub === 'footer') {
      const target = isSlash ? ctx.options.getUser('membre') : ctx.mentions.users.first();
      if (!target) return;
      db.prepare(`INSERT INTO guilds (id, join_footer_user) VALUES (?, ?)
        ON CONFLICT(id) DO UPDATE SET join_footer_user = ?`).run(guildId, target.id, target.id);
      return ctx.reply({ embeds: [successEmbed(`Footer défini sur ${target.username}.`)] });
    }

    if (sub === 'background') {
      const url = isSlash ? ctx.options.getString('url') : args[1];
      db.prepare(`INSERT INTO guilds (id, join_background) VALUES (?, ?)
        ON CONFLICT(id) DO UPDATE SET join_background = ?`).run(guildId, url, url);
      return ctx.reply({ embeds: [successEmbed('Image de fond mise à jour.')] });
    }

    if (sub === 'on') {
      db.prepare(`INSERT INTO guilds (id, join_image_enabled) VALUES (?, 1)
        ON CONFLICT(id) DO UPDATE SET join_image_enabled = 1`).run(guildId);
      return ctx.reply({ embeds: [successEmbed('Image de bienvenue activée.')] });
    }

    if (sub === 'off') {
      db.prepare(`INSERT INTO guilds (id, join_image_enabled) VALUES (?, 0)
        ON CONFLICT(id) DO UPDATE SET join_image_enabled = 0`).run(guildId);
      return ctx.reply({ embeds: [successEmbed('Image de bienvenue désactivée.')] });
    }
  },
};