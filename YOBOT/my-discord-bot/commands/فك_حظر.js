const { PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: '!فك_حظر',
    async execute(message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.BanMembers)) return message.reply('ليس لديك صلاحية فك الحظر');
        const userId = args[0];
        if (!userId || isNaN(userId)) return message.reply('يرجى وضع آي دي العضو المراد فك الحظر عنه');
        try {
            await message.guild.members.unban(userId);
            message.channel.send(`تم فك الحظر عن العضو: <@${userId}>`);
        } catch {
            message.reply('تعذر فك الحظر، تأكد من صحة الآي دي وأن العضو محظور فعلاً');
        }
    }
};
