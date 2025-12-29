const { EmbedBuilder, SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { resetAllInfractions, getSettings } = require('../../utils/functions');

module.exports = {
    name: '!تصفير-مخالفات',
    data: new SlashCommandBuilder()
        .setName('تصفير-مخالفات')
        .setDescription('تصفير جميع المخالفات في هذا السيرفر (للمشرف فقط)')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(input, args) {
        const isInteraction = typeof input?.isChatInputCommand === 'function' && input.isChatInputCommand();
        if (isInteraction) {
            const interaction = input;
            if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
                return interaction.reply({ content: 'يجب أن تكون أدمن.', ephemeral: true });
            }
            await interaction.deferReply({ ephemeral: true });
            const affected = await resetAllInfractions(interaction.guild.id);
            // try to remove stopRole from affected members if applicable
            try {
                const settings = await getSettings(interaction.guild.id);
                if (settings && settings.stopRoleId) {
                    for (const uid of affected) {
                        const member = await interaction.guild.members.fetch(uid).catch(() => null);
                        if (member && member.roles.cache.has(settings.stopRoleId)) {
                            await member.roles.remove(settings.stopRoleId).catch(() => {});
                        }
                    }
                }
            } catch (e) {
                // ignore role removal errors
            }
            const embed = new EmbedBuilder()
                .setTitle('تصفير المخالفات')
                .setDescription('تم تصفير مخالفات المستخدمين في هذا السيرفر.')
                .addFields([{ name: 'عدد المستخدمين المتأثرين', value: `${affected.length}`, inline: true }])
                .setColor(0x00AE86);
            return interaction.editReply({ embeds: [embed] });
        } else {
            const message = input;
            const { member, guild } = message;
            if (!member.permissions.has('Administrator')) return message.reply('يجب أن تكون أدمن.');
            const affected = await resetAllInfractions(guild.id);
            try {
                const settings = await getSettings(guild.id);
                if (settings && settings.stopRoleId) {
                    for (const uid of affected) {
                        const m = await guild.members.fetch(uid).catch(() => null);
                        if (m && m.roles.cache.has(settings.stopRoleId)) {
                            await m.roles.remove(settings.stopRoleId).catch(() => {});
                        }
                    }
                }
            } catch (e) {}
            const embed = new EmbedBuilder()
                .setTitle('تصفير المخالفات')
                .setDescription('تم تصفير مخالفات المستخدمين في هذا السيرفر.')
                .addFields([{ name: 'عدد المستخدمين المتأثرين', value: `${affected.length}`, inline: true }])
                .setColor(0x00AE86);
            return message.reply({ embeds: [embed] });
        }
    }
};
