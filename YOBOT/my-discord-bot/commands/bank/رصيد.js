const { EmbedBuilder } = require('discord.js');
const { getBalances } = require('../../utils/functions');

module.exports = {
    name: '!رصيد',
    async execute(message) {
        const { guild, author } = message;
        const bal = await getBalances(guild.id, author.id);
        const embed = new EmbedBuilder()
            .setTitle('رصيدك')
            .addFields([
                { name: 'النقدي', value: `${bal.cash}`, inline: true },
                { name: 'البنك', value: `${bal.bank}`, inline: true }
            ])
            .setColor(0x00AE86);
        message.reply({ embeds: [embed] });
    }
};