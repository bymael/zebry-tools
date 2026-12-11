import dotenv from 'dotenv';
dotenv.config();

export const config = {
  token: process.env.DISCORD_TOKEN,
  clientId: process.env.CLIENT_ID,
  guildId: process.env.GUILD_ID,
  defaultPrefix: process.env.MAIN_PREFIX || ';',
  botName: 'Zebry-Tools',
  colors: {
    primary: '#8B5CF6',
    success: '#57F287',
    error: '#ED4245',
    warning: '#FEE75C',
  },
  xp: {
    msgMin: 15,
    msgMax: 25,
    voicePerMinute: 5,
    baseLevelXp: 100,
    exponent: 1.5,
  },
};