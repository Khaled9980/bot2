const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { getInfractions, payInfraction } = require('../../utils/functions');

module.exports = {
    name: 'payDropdown',
    async execute(message) {
        const { guild, author } = message;
        const all = await getInfractions(guild.id, author.id);
        const infractions = (Array.isArray(all) ? all : []).filter(i => !i.paid);
        if (infractions.length === 0) {
            return message.reply({ embeds: [new EmbedBuilder().setDescription('لا توجد مخالفات غير مسددة.').setColor(0xFF0000)] });
        }
        const options = infractions.map(i => ({
            label: `${i.type} | غرامة: ${i.fine}`,
            value: i.id // رقم المخالفة يبقى في value فقط، ولا يظهر للمستخدم
        }));
        // namespace the customId so only the command invoker can interact
        const select = new StringSelectMenuBuilder()
            .setCustomId(`pay_infraction_select_${author.id}`)
            .setPlaceholder('اختر المخالفة')
            .addOptions(options);
        const button = new ButtonBuilder()
            .setCustomId(`pay_infraction_btn_${author.id}`)
            .setLabel('تسديد')
            .setStyle(ButtonStyle.Success);
        const row1 = new ActionRowBuilder().addComponents(select);
        const row2 = new ActionRowBuilder().addComponents(button);
        await message.reply({
            embeds: [new EmbedBuilder().setTitle('تسديد مخالفة').setDescription('اختر المخالفة ثم اضغط تسديد.').setColor(0x00AE86)],
            components: [row1, row2]
        });
    }
};