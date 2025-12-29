const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: '!مسح',
    data: new SlashCommandBuilder()
        .setName('مسح')
        .setDescription('مسح عدد من الرسائل في الروم')
        .addIntegerOption(option => option.setName('عدد').setDescription('عدد الرسائل').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
    async execute(message, args) {
        // برفكس
        if (!message.member.permissions.has(PermissionFlagsBits.ManageMessages)) return message.reply('ليس لديك صلاحية المسح');
        const count = parseInt(args[0]);
        if (isNaN(count) || count < 1 || count > 100) return message.reply('حدد رقم بين 1 و 100');
    await message.channel.bulkDelete(count, true);
    message.channel.send(`تم مسح ${count} رسالة`).then(msg => setTimeout(() => msg.delete(), 3000));
    },
    async slashExecute(interaction) {
        // سلاش
        const count = interaction.options.getInteger('عدد');
        await interaction.channel.bulkDelete(count, true);
        await interaction.reply({ content: `تم مسح ${count} رسالة`, ephemeral: true });
    }
};
