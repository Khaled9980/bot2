const { getCoins } = require('../utils/coinHandler');
const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    // تعريف السلاش كوماندر
    data: new SlashCommandBuilder()
        .setName('coin')
        .setDescription('يعرض رصيد YoCoin الخاص بك'),

    // تنفيذ البريفكس
    async executePrefix(message) {
        const userId = message.author.id;
        const data = await getCoins(userId);

        const embed = new EmbedBuilder()
            .setTitle(`${message.author.username}، رصيدك الحالي`)
            .setDescription(`رصيدك: **${data.balance} YoCoin**`)
            .setColor(0x0000FF);

        message.reply({ embeds: [embed] });
    },

    // تنفيذ السلاش
    async execute(interaction) {
        const userId = interaction.user.id;
        const data = await getCoins(userId);

        const embed = new EmbedBuilder()
            .setTitle(`${interaction.user.username}، رصيدك الحالي`)
            .setDescription(`رصيدك: **${data.balance} YoCoin**`)
            .setColor(0x0000FF);

        interaction.reply({ embeds: [embed], ephemeral: true });
    }
};
