import { SlashCommandBuilder, AttachmentBuilder } from 'discord.js';
import { createCanvas, loadImage } from 'canvas';
import { getUser, xpForLevel } from '../../../database/db.js';

export default {
  name: 'levelcard',
  description: 'Affiche la carte de niveau d\'un membre',
  data: new SlashCommandBuilder()
    .setName('levelcard')
    .setDescription('Affiche la carte de niveau')
    .addUserOption(o => o.setName('membre').setDescription('Membre ciblé')),

  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const target = isSlash ? (ctx.options.getUser('membre') || ctx.user) : (ctx.mentions.users.first() || ctx.author);
    const user = getUser(ctx.guild.id, target.id);
    const needed = xpForLevel(user.level);
    const progress = Math.min(1, user.xp / needed);

    // Création de l'image
    const canvas = createCanvas(800, 250);
    const context = canvas.getContext('2d');

    // Fond (tu peux changer l'URL par défaut)
    context.fillStyle = '#2b2d31';
    context.fillRect(0, 0, 800, 250);

    // Avatar
    try {
      const avatar = await loadImage(target.displayAvatarURL({ extension: 'png', size: 256 }));
      context.save();
      context.beginPath();
      context.arc(125, 125, 80, 0, Math.PI * 2);
      context.closePath();
      context.clip();
      context.drawImage(avatar, 45, 45, 160, 160);
      context.restore();
    } catch {}

    // Texte (Nom)
    context.fillStyle = '#ffffff';
    context.font = 'bold 36px sans-serif';
    context.fillText(target.username, 240, 100);

    // Texte (Niveau)
    context.font = '24px sans-serif';
    context.fillStyle = '#cccccc';
    context.fillText(`Niveau ${user.level}`, 240, 140);

    // Barre de progression
    context.fillStyle = '#40444b';
    context.fillRect(240, 160, 500, 20);
    context.fillStyle = '#8B5CF6'; // Couleur violette
    context.fillRect(240, 160, 500 * progress, 20);

    // Texte XP
    context.fillStyle = '#ffffff';
    context.font = '18px sans-serif';
    context.fillText(`${user.xp} / ${needed} XP`, 240, 210);

    const attachment = new AttachmentBuilder(canvas.toBuffer(), { name: 'levelcard.png' });
    
    if (isSlash) await ctx.reply({ files: [attachment] });
    else await ctx.reply({ files: [attachment] });
  },
};
