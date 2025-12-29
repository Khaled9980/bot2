const { EmbedBuilder, SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { resetAllBanks } = require('../../utils/functions');

module.exports = {
    name: '!تصفير',
    data: new SlashCommandBuilder()
        .setName('تصفير')
        .setDescription('تصفير أموال البنك في هذا السيرفر (للمشرف فقط)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(input, args) {
        const isInteraction = typeof input?.isChatInputCommand === 'function' && input.isChatInputCommand();
        if (isInteraction) {
            const interaction = input;
            if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
                return interaction.reply({ content: 'يجب أن تكون أدمن.', ephemeral: true });
            }
            await interaction.deferReply({ ephemeral: true });
            const affected = await resetAllBanks(interaction.guild.id);
            const embed = new EmbedBuilder()
                .setTitle('تصفير أموال البنك')
                .setDescription(`تم تصفير بنوك المستخدمين في هذا السيرفر.`)
                .addFields([{ name: 'عدد الحسابات المتأثرة', value: `${affected}`, inline: true }])
                .setColor(0xFF0000);
            return interaction.editReply({ embeds: [embed] });
        } else {
            const message = input;
            const { member, guild } = message;
            if (!member.permissions.has('Administrator')) return message.reply('يجب أن تكون أدمن.');
            const affected = await resetAllBanks(guild.id);
            const embed = new EmbedBuilder()
                .setTitle('تصفير أموال البنك')
                .setDescription(`تم تصفير بنوك المستخدمين في هذا السيرفر.`)
                .addFields([{ name: 'عدد الحسابات المتأثرة', value: `${affected}`, inline: true }])
                .setColor(0xFF0000);
            return message.reply({ embeds: [embed] });
        }
    }
};
