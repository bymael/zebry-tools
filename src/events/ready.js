export default {
  name: 'clientReady',
  once: true,
  async execute(client) {
    console.log(`🦓 Zebry-Tools connecté en tant que ${client.user.tag}`);
    client.user.setActivity(';help | Zebry-Tools', { type: 3 });
  },
};