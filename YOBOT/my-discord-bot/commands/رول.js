const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: 'role',
    data: new SlashCommandBuilder()
        .setName('رول')
        .setDescription('إعطاء أو إزالة رتبة لعضو')
        .addStringOption(option => option.setName('اكشن').setDescription('اختر العملية').setRequired(true)
            .addChoices(
                { name: 'اعطاء', value: 'add' },
                { name: 'ازالة', value: 'remove' }
            ))
        .addRoleOption(option => option.setName('رتبة').setDescription('الرتبة').setRequired(true))
        .addUserOption(option => option.setName('عضو').setDescription('العضو').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async slashExecute(interaction) {
        const action = interaction.options.getString('اكشن');
        const role = interaction.options.getRole('رتبة');
        const member = interaction.options.getMember('عضو');
        if (!member || !role) return await interaction.reply({ content: 'تعذر العثور على العضو أو الرتبة.', ephemeral: true });
        if (action === 'add') {
            await member.roles.add(role);
            await interaction.reply({ content: `✅ تم إعطاء رتبة ${role.name} لـ ${member.user.tag}`, ephemeral: true });
        } else if (action === 'remove') {
            await member.roles.remove(role);
            await interaction.reply({ content: `❌ تم إزالة رتبة ${role.name} من ${member.user.tag}`, ephemeral: true });
        } else {
            await interaction.reply({ content: 'يرجى اختيار اكشن صحيح (اعطاء أو ازالة)', ephemeral: true });
        }
    }
};
