import db from '../database/db.js';

export default {
  name: 'guildMemberUpdate',
  async execute(oldMember, newMember) {
    if (oldMember.displayName === newMember.displayName) return;
    db.prepare('INSERT INTO prevnames (user_id, guild_id, old_name, changed_at) VALUES (?, ?, ?, ?)')
      .run(newMember.id, newMember.guild.id, oldMember.displayName, Date.now());
  },
};