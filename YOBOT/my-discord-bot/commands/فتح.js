const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: '!فتح',
    data: new SlashCommandBuilder()
        .setName('فتح')
        .setDescription('فتح الروم الحالي')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
    async execute(message) {
        if (!message.member.permissions.has(PermissionFlagsBits.ManageChannels)) return message.reply('ليس لديك صلاحية فتح الروم');
        await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: true });
        message.reply('تم فتح الروم');
    },
    async slashExecute(interaction) {
        await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: true });
        await interaction.reply({ content: 'تم فتح الروم', ephemeral: true });
    }
};
