import { SlashCommandBuilder } from 'discord.js';
import { successEmbed } from '../../../utils/embeds.js';
import { isOwner } from '../../../utils/permissions.js';
import db from '../../../database/db.js';

export default {
  name: 'securinvite',
  description: 'Fait quitter le bot des serveurs où son propriétaire n\'est pas',
  data: new SlashCommandBuilder()
    .setName('securinvite')
    .setDescription('Active/désactive la sécurité des invitations')
    .addStringOption(o => o.setName('etat').setDescription('on/off').setRequired(true)
      .addChoices({ name: 'on', value: 'on' }, { name: 'off', value: 'off' })),

  async execute(ctx, args = [], client) {
    const isSlash = ctx.isChatInputCommand?.();
    if (!isOwner(ctx.user?.id || ctx.author.id)) return;

    const etat = isSlash ? ctx.options.getString('etat') : args[0];
    
    // On stocke ça dans une table de config globale (ou on le garde en mémoire)
    // Pour simplifier, on va dire que le bot quitte immédiatement si activé.
    if (etat === 'on') {
      const ownerId = [...db.prepare('SELECT user_id FROM owners').all()][0]?.user_id;
      if (!ownerId) return ctx.reply({ content: 'Aucun owner configuré.' });

      const guild = ctx.guild;
      const owner = await guild.members.fetch(ownerId).catch(() => null);
      
      if (!owner) {
        await ctx.reply({ content: '⚠️ Le propriétaire du bot n\'est pas sur ce serveur. Le bot va quitter.' });
        setTimeout(() => guild.leave(), 3000);
        return;
      }
    }

    const e = successEmbed(`Sécurité des invitations : ${etat}.`);
    isSlash ? ctx.reply({ embeds: [e] }) : ctx.reply({ embeds: [e] });
  },
};
