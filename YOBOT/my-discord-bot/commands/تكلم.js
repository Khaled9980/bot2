const { PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: '!تكلم',
    async execute(message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.ModerateMembers)) return message.reply('ليس لديك صلاحية فك التايم أوت');
        const member = message.mentions.members.first();
        if (!member) return message.reply('يرجى منشن العضو المراد فك التايم أوت عنه');
        try {
            await member.timeout(null, `فك التايم أوت من قبل ${message.author.tag}`);
            message.channel.send(`تم فك التايم أوت عن ${member.user.tag}`);
        } catch {
            message.reply('تعذر فك التايم أوت، تأكد من صحة المنشن وأن العضو لديه تايم أوت فعلاً');
        }
    }
};
