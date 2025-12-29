const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const { readGuildData, writeGuildData } = require('../../utils/jsonHandler');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('add-infraction-type')
        .setDescription('إضافة نوع مخالفة جديد لهذا السيرفر')
        .addStringOption(option =>
            option.setName('name').setDescription('اسم المخالفة').setRequired(true))
        .addIntegerOption(option =>
            option.setName('fine').setDescription('قيمة الغرامة').setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    async execute(interaction) {
        const name = interaction.options.getString('name');
        const fine = interaction.options.getInteger('fine');
        const guildId = interaction.guild.id;
    const data = await readGuildData(guildId);
        if (!Array.isArray(data.infractionTypes)) data.infractionTypes = [];
        // احسب عدد الأنواع المخصصة (غير الافتراضية)
            // احسب فقط الأنواع المخصصة (غير الأساسية)
            const basicTypes = [
                "تجاوز السرعة", 
                "قطع الإشارة", 
                "قياده من دون رخصه  / لوحة", 
                "تفحيط", 
                "الوقوف الخاطئ"
            ];
            const customTypes = data.infractionTypes.filter(t => !basicTypes.includes(t.value));
        if (customTypes.length >= 3) {
            return interaction.reply({ content: 'لا يمكنك إضافة أكثر من 3 مخالفات مخصصة لهذا السيرفر. احذف واحدة أولاً.', ephemeral: true });
        }
        if (data.infractionTypes.find(t => t.value === name)) {
            return interaction.reply({ content: 'هذا النوع موجود بالفعل.', ephemeral: true });
        }
        data.infractionTypes.push({ label: name, value: name, fine });
    await writeGuildData(guildId, data);
        const embed = new EmbedBuilder()
            .setTitle('تمت إضافة نوع مخالفة')
            .setDescription(`الاسم: ${name}\nالغرامة: ${fine}`)
            .setColor(0x00FF00);
        interaction.reply({ embeds: [embed] });
    }
};
