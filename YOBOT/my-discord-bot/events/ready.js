module.exports = (client) => {
    client.on('ready', () => {
        console.log(`Bot is ready!`);
        const activity = process.env.BOT_ACTIVITY || 'Playing with YoCoin';
        try {
            client.user.setPresence({ activities: [{ name: activity, type: 0 }], status: 'online' });
        } catch (e) {
            console.error('Failed to set presence:', e);
        }
    });
};
