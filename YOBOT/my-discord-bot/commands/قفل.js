const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: '!قفل',
    data: new SlashCommandBuilder()
        .setName('قفل')
        .setDescription('قفل الروم الحالي')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),
    async execute(message) {
        if (!message.member.permissions.has(PermissionFlagsBits.ManageChannels)) return message.reply('ليس لديك صلاحية قفل الروم');
        await message.channel.permissionOverwrites.edit(message.guild.roles.everyone, { SendMessages: false });
        message.reply('تم قفل الروم');
    },
    async slashExecute(interaction) {
        await interaction.channel.permissionOverwrites.edit(interaction.guild.roles.everyone, { SendMessages: false });
        await interaction.reply({ content: 'تم قفل الروم', ephemeral: true });
    }
};
