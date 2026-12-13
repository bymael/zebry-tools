import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { config } from '../../../config.js';
import { parseTime } from '../../../utils/time.js';

export default {
  name: 'stats',
  description: 'Affiche des statistiques détaillées',
  data: new SlashCommandBuilder()
    .setName('stats')
    .setDescription('Affiche des statistiques détaillées')
    .addSubcommand(s => s
      .setName('server')
      .setDescription('Statistiques globales du serveur'))
    .addSubcommand(s => s
      .setName('user')
      .setDescription("Statistiques d'un membre")
      .addUserOption(o => o.setName('membre').setDescription('Membre ciblé')))
    .addSubcommand(s => s
      .setName('channel')
      .setDescription("Statistiques d'un salon")
      .addChannelOption(o => o.setName('salon').setDescription('Salon ciblé')))
    .addSubcommand(s => s
      .setName('best')
      .setDescription('Membres et salons les plus actifs')
      .addStringOption(o => o
        .setName('temps')
        .setDescription('Période (ex: 7d, 24h, 1w, 1mo)')
        .setRequired(false))),

  async execute(ctx, args = []) {
    const isSlash = ctx.isChatInputCommand?.();
    const sub = isSlash ? ctx.options.getSubcommand() : (args[0] || 'server');
    const guildId = ctx.guild.id;
    const reply = (data) => isSlash ? ctx.reply(data) : ctx.reply(data);

    // ─────────────────────────────────────────────
    // ;stats server
    // ─────────────────────────────────────────────
    if (sub === 'server') {
      const members = ctx.guild.memberCount;
      const bots = ctx.guild.members.cache.filter(m => m.user.bot).size;
      const humans = members - bots;
      const online = ctx.guild.members.cache.filter(m => m.presence?.status && m.presence.status !== 'offline').size;

      // Activité sur 7 jours
      const weekAgo = Date.now() - 7 * 86400000;
      const activeWeek = db.prepare(
        'SELECT COUNT(*) as c FROM users WHERE guild_id = ? AND last_message_at > ?'
      ).get(guildId, weekAgo).c;

      const totalMessages = db.prepare(
        'SELECT SUM(messages) as m FROM users WHERE guild_id = ?'
      ).get(guildId).m || 0;

      const totalVoice = db.prepare(
        'SELECT SUM(voice_seconds) as v FROM users WHERE guild_id = ?'
      ).get(guildId).v || 0;

      const embed = new EmbedBuilder()
        .setColor(config.colors.primary)
        .setTitle(`📊 Statistiques de ${ctx.guild.name}`)
        .setThumbnail(ctx.guild.iconURL({ size: 256 }))
        .addFields(
          { name: '👥 Membres', value: `${members}`, inline: true },
          { name: '🤖 Bots', value: `${bots}`, inline: true },
          { name: '👤 Humains', value: `${humans}`, inline: true },
          { name: '🟢 En ligne', value: `${online}`, inline: true },
          { name: '💬 Salons', value: `${ctx.guild.channels.cache.size}`, inline: true },
          { name: '🎭 Rôles', value: `${ctx.guild.roles.cache.size}`, inline: true },
          { name: '🚀 Boosts', value: `${ctx.guild.premiumSubscriptionCount || 0}`, inline: true },
          { name: '✨ Niveau boost', value: `${ctx.guild.premiumTier}`, inline: true },
          { name: '📅 Créé le', value: `<t:${Math.floor(ctx.guild.createdTimestamp / 1000)}:D>`, inline: true },
          { name: '📈 Actifs (7j)', value: `${activeWeek}`, inline: true },
          { name: '✉️ Messages totaux', value: `${totalMessages}`, inline: true },
          { name: '🎙️ Vocal total', value: `${Math.floor(totalVoice / 3600)}h`, inline: true },
        )
        .setFooter({ text: 'Zebry-Tools • Statistiques serveur' })
        .setTimestamp();

      return reply({ embeds: [embed] });
    }

    // ─────────────────────────────────────────────
    // ;stats user [membre]
    // ─────────────────────────────────────────────
    if (sub === 'user') {
      const target = isSlash
        ? (ctx.options.getUser('membre') || ctx.user)
        : (ctx.mentions.users.first() || ctx.author);

      const u = db.prepare(
        'SELECT * FROM users WHERE guild_id = ? AND user_id = ?'
      ).get(guildId, target.id) || {
        xp: 0, level: 0, messages: 0, voice_seconds: 0, reputation: 0, last_message_at: 0,
      };

      // Rang dans le serveur
      const rankMessages = db.prepare(
        'SELECT COUNT(*) + 1 as r FROM users WHERE guild_id = ? AND messages > ?'
      ).get(guildId, u.messages).r;

      const rankVoice = db.prepare(
        'SELECT COUNT(*) + 1 as r FROM users WHERE guild_id = ? AND voice_seconds > ?'
      ).get(guildId, u.voice_seconds).r;

      const rankLevel = db.prepare(
        'SELECT COUNT(*) + 1 as r FROM users WHERE guild_id = ? AND level > ?'
      ).get(guildId, u.level).r;

      // Invitations
      const inv = db.prepare(
        'SELECT normal, bonus FROM invites WHERE guild_id = ? AND user_id = ?'
      ).get(guildId, target.id) || { normal: 0, bonus: 0 };
      const totalInvites = inv.normal + inv.bonus;

      // Rôles
      const member = ctx.guild.members.cache.get(target.id);
      const roleCount = member ? member.roles.cache.size - 1 : 0; // -1 pour @everyone

      const embed = new EmbedBuilder()
        .setColor(config.colors.primary)
        .setTitle(`📊 Statistiques de ${target.username}`)
        .setThumbnail(target.displayAvatarURL({ size: 256 }))
        .addFields(
          { name: '🎚️ Niveau', value: `**${u.level}** (#${rankLevel})`, inline: true },
          { name: '✨ XP', value: `${u.xp}`, inline: true },
          { name: '✉️ Messages', value: `${u.messages} (#${rankMessages})`, inline: true },
          { name: '🎙️ Vocal', value: `${Math.floor(u.voice_seconds / 60)} min (#${rankVoice})`, inline: true },
          { name: '⭐ Réputation', value: `${u.reputation}`, inline: true },
          { name: '📨 Invitations', value: `${totalInvites}`, inline: true },
          { name: '🎭 Rôles', value: `${roleCount}`, inline: true },
          {
            name: '📅 Dernier message',
            value: u.last_message_at
              ? `<t:${Math.floor(u.last_message_at / 1000)}:R>`
              : 'Aucun',
            inline: true,
          },
          {
            name: '🎂 Anniversaire',
            value: u.birthday || 'Non défini',
            inline: true,
          },
        )
        .setFooter({ text: 'Zebry-Tools • Statistiques membre' })
        .setTimestamp();

      return reply({ embeds: [embed] });
    }

    // ─────────────────────────────────────────────
    // ;stats channel [salon]
    // ─────────────────────────────────────────────
    if (sub === 'channel') {
      const ch = isSlash
        ? (ctx.options.getChannel('salon') || ctx.channel)
        : (ctx.mentions.channels.first() || ctx.channel);

      const embed = new EmbedBuilder()
        .setColor(config.colors.primary)
        .setTitle(`📊 Statistiques de #${ch.name}`)
        .addFields(
          { name: '🆔 ID', value: `\`${ch.id}\``, inline: true },
          { name: '📁 Type', value: `${ch.type}`, inline: true },
          { name: '📅 Créé le', value: `<t:${Math.floor(ch.createdTimestamp / 1000)}:D>`, inline: true },
          { name: '👥 Membres', value: `${ch.members?.size ?? 'N/A'}`, inline: true },
          { name: '🔢 Position', value: `${ch.position}`, inline: true },
          { name: '📝 Sujet', value: ch.topic || '*Aucun*', inline: false },
        )
        .setFooter({ text: 'Zebry-Tools • Statistiques salon' })
        .setTimestamp();

      return reply({ embeds: [embed] });
    }

    // ─────────────────────────────────────────────
    // ;stats best [temps]
    // ─────────────────────────────────────────────
    if (sub === 'best') {
      const periodStr = isSlash
        ? (ctx.options.getString('temps') || '7d')
        : (args[1] || '7d');

      const ms = parseTime(periodStr) || 7 * 86400000;
      const cutoff = Date.now() - ms;

      // Top membres par messages
      const topMessages = db.prepare(`
        SELECT user_id, messages FROM users
        WHERE guild_id = ? AND last_message_at > ?
        ORDER BY messages DESC LIMIT 10
      `).all(guildId, cutoff);

      // Top membres par vocal
      const topVoice = db.prepare(`
        SELECT user_id, voice_seconds FROM users
        WHERE guild_id = ? AND voice_seconds > 0
        ORDER BY voice_seconds DESC LIMIT 10
      `).all(guildId);

      // Top invitations (sur la période)
      const topInvites = db.prepare(`
        SELECT inviter_id, COUNT(*) as c FROM invite_log
        WHERE guild_id = ? AND joined_at > ?
        GROUP BY inviter_id
        ORDER BY c DESC LIMIT 10
      `).all(guildId, cutoff);

      const memberText = topMessages.length
        ? topMessages.map((r, i) =>
            `**${i + 1}.** <@${r.user_id}> — ${r.messages} msg`
          ).join('\n')
        : '*Aucune donnée*';

      const voiceText = topVoice.length
        ? topVoice.map((r, i) =>
            `**${i + 1}.** <@${r.user_id}> — ${Math.floor(r.voice_seconds / 60)} min`
          ).join('\n')
        : '*Aucune donnée*';

      const inviteText = topInvites.length
        ? topInvites.map((r, i) =>
            `**${i + 1}.** <@${r.inviter_id}> — ${r.c} invite${r.c > 1 ? 's' : ''}`
          ).join('\n')
        : '*Aucune donnée*';

      const embed = new EmbedBuilder()
        .setColor(config.colors.primary)
        .setTitle(`📊 Top activité — ${periodStr}`)
        .addFields(
          { name: '💬 Messages', value: memberText, inline: false },
          { name: '🎙️ Vocal', value: voiceText, inline: false },
          { name: '📨 Invitations', value: inviteText, inline: false },
        )
        .setFooter({ text: 'Zebry-Tools • Statistiques top' })
        .setTimestamp();

      return reply({ embeds: [embed] });
    }

    // Fallback
    return reply({
      embeds: [
        new EmbedBuilder()
          .setColor(config.colors.error)
          .setDescription('❌ Sous-commande inconnue.'),
      ],
    });
  },
};