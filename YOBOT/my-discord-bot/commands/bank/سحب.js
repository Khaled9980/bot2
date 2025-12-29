const { EmbedBuilder } = require('discord.js');
const { withdraw, getSettings } = require('../../utils/functions');

module.exports = {
    name: '!سحب',
    async execute(message, args) {
        const { guild, author } = message;
        const amount = parseInt(args[0]);
        if (isNaN(amount) || amount <= 0) {
            return message.reply('يرجى إدخال مبلغ صحيح.');
        }
        const settings = await getSettings(guild.id);
        if (settings && settings.stopRoleId && message.member.roles.cache.has(settings.stopRoleId)) {
            return message.reply('❌ ممنوع عليك العمليات البنكية (تم الإيقاف).');
        }
        const success = await withdraw(guild.id, author.id, amount);
        const embed = new EmbedBuilder()
            .setTitle('سحب')
            .setDescription(success ? `تم سحب ${amount} بنجاح.` : 'لا يوجد لديك رصيد كافي في البنك.')
            .setColor(success ? 0x00AE86 : 0xFF0000);
        message.reply({ embeds: [embed] });
    }
};