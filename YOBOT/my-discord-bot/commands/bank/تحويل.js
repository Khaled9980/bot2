const { EmbedBuilder } = require('discord.js');
const { readGuildData, writeGuildData } = require('../../utils/jsonHandler');
const { getSettings } = require('../../utils/functions');

module.exports = {
    name: '!تحويل',
    async execute(message) {
        const { guild, author, mentions } = message;
        const recipient = mentions.users.first();
        const args = message.content.split(' ');
        const amount = parseInt(args[2], 10);
        if (!recipient || isNaN(amount) || amount <= 0) {
            return message.reply('يرجى ذكر المستخدم والمبلغ بشكل صحيح: !تحويل @user 100');
        
        } if (recipient.id === author.id) {
            return message.reply('❌ لا يمكنك تحويل الأموال لنفسك.');
        }
        const guildId = guild.id;
        const senderId = author.id;
        const settings = await getSettings(guildId);
        if (settings && settings.stopRoleId && message.member.roles.cache.has(settings.stopRoleId)) {
            return message.reply('❌ ممنوع عليك العمليات البنكية (تم الإيقاف).');
        }
        const data = await readGuildData(guildId);
        if (!data.users[senderId] || data.users[senderId].bank < amount) {
            return message.reply('رصيدك في البنك غير كافي أو المبلغ غير صحيح.');
        }
        if (!data.users[recipient.id]) {
            data.users[recipient.id] = { cash: 0, bank: 0 };
        }
        data.users[senderId].bank -= amount;
        data.users[recipient.id].bank += amount;
    await writeGuildData(guildId, data);
        const embed = new EmbedBuilder()
            .setTitle('تم التحويل بنجاح')
            .setDescription(`تم تحويل مبلغ **${amount}** من بنكك إلى <@${recipient.id}>`)
            .setColor(0x00BFFF);
        message.reply({ embeds: [embed] });
    }
};
