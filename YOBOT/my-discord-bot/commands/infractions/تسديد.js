
const { EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder } = require('discord.js');
const { readGuildData, writeGuildData } = require('../../utils/jsonHandler');

module.exports = {
    name: '!تسديد',
    async execute(message) {
        const { guild, author } = message;
    const data = await readGuildData(guild.id);
    const user = data.users[author.id];
        if (!user || !Array.isArray(user.infractions)) {
            return message.reply({ embeds: [new EmbedBuilder().setDescription('لا توجد مخالفات غير مسددة.').setColor(0xFF0000)] });
        }
        const unpaid = user.infractions.filter(i => !i.paid);
        if (unpaid.length === 0) {
            return message.reply({ embeds: [new EmbedBuilder().setDescription('لا توجد مخالفات غير مسددة.').setColor(0xFF0000)] });
        }
        const options = unpaid.map(i => ({
            label: `${i.type} | غرامة: ${i.fine}`,
            value: i.id // رقم المخالفة يبقى في value فقط، ولا يظهر للمستخدم
        }));
        const select = new StringSelectMenuBuilder()
            .setCustomId(`pay_infraction_select_${author.id}`)
            .setPlaceholder('اختر مخالفة لتسديدها')
            .addOptions(options);
        const row = new ActionRowBuilder().addComponents(select);
        await message.reply({
            embeds: [new EmbedBuilder().setTitle('تسديد مخالفة').setDescription('اختر مخالفة من القائمة ليتم تسديدها مباشرة من البنك فقط.').setColor(0x00AE86)],
            components: [row]
        });
    }
};