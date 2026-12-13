import { SlashCommandBuilder, AttachmentBuilder } from 'discord.js';
import db from '../../../database/db.js';
import { ChartJSNodeCanvas } from 'chartjs-node-canvas';
import { config } from '../../../config.js';

export default {
  name: 'graph',
  description: 'Affiche un graphe des statistiques',
  data: new SlashCommandBuilder().setName('graph').setDescription('Graphe des statistiques'),
  async execute(ctx) {
    const isSlash = ctx.isChatInputCommand?.();
    const rows = db.prepare('SELECT last_message_at FROM users WHERE guild_id = ? AND last_message_at > 0').all(ctx.guild.id);
    const days = 7;
    const now = Date.now();
    const labels = [];
    const data = [];
    for (let i = days - 1; i >= 0; i--) {
      const dayStart = now - i * 86400000;
      const dayEnd = dayStart + 86400000;
      labels.push(new Date(dayStart).toLocaleDateString('fr'));
      data.push(rows.filter(r => r.last_message_at >= dayStart && r.last_message_at < dayEnd).length);
    }

    const canvas = new ChartJSNodeCanvas({ width: 800, height: 400 });
    const buffer = await canvas.renderToBuffer({
      type: 'line',
      data: { labels, datasets: [{ label: 'Messages', data, borderColor: config.colors.primary, fill: false }] },
    });
    const attachment = new AttachmentBuilder(buffer, { name: 'graph.png' });
    isSlash ? ctx.reply({ files: [attachment] }) : ctx.reply({ files: [attachment] });
  },
};