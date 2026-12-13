import { SlashCommandBuilder, AttachmentBuilder } from 'discord.js';
import { createCanvas, loadImage } from 'canvas';

export default {
  name: 'picart',
  description: 'Compile les photos de profil en une image',
  data: new SlashCommandBuilder().setName('picart').setDescription('Compile les photos de profil'),

  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    await (isSlash ? ctx.deferReply() : ctx.channel.sendTyping());

    const members = [...ctx.guild.members.cache.values()]
      .filter(m => !m.user.bot)
      .slice(0, 100); // limite à 100 pour éviter le lag

    const size = 64;
    const cols = 10;
    const rows = Math.ceil(members.length / cols);
    const canvas = createCanvas(cols * size, rows * size);
    const c = canvas.getContext('2d');

    for (let i = 0; i < members.length; i++) {
      const x = (i % cols) * size;
      const y = Math.floor(i / cols) * size;
      try {
        const avatar = await loadImage(members[i].user.displayAvatarURL({ extension: 'png', size: 64 }));
        c.drawImage(avatar, x, y, size, size);
      } catch {}
    }

    const buffer = canvas.toBuffer();
    const attachment = new AttachmentBuilder(buffer, { name: 'picart.png' });

    isSlash ? ctx.editReply({ files: [attachment] }) : ctx.channel.send({ files: [attachment] });
  },
};