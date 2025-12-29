const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { readGuildData, writeGuildData } = require('../../utils/jsonHandler');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('remove-infraction-type')
        .setDescription('حذف نوع مخالفة من هذا السيرفر')
        .addStringOption(option =>
            option.setName('name').setDescription('اسم المخالفة').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        const name = interaction.options.getString('name');
        const guildId = interaction.guild.id;
    const data = await readGuildData(guildId);
        if (!Array.isArray(data.infractionTypes)) data.infractionTypes = [];
        const before = data.infractionTypes.length;
        data.infractionTypes = data.infractionTypes.filter(t => t.value !== name);
        if (data.infractionTypes.length === before) {
            return interaction.reply({ content: 'لم يتم العثور على هذا النوع.', ephemeral: true });
        }
    await writeGuildData(guildId, data);
        const embed = new EmbedBuilder()
            .setTitle('تم حذف نوع مخالفة')
            .setDescription(`تم حذف: ${name}`)
            .setColor(0xFF9900);
        interaction.reply({ embeds: [embed] });
    }
};
