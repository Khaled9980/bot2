const { EmbedBuilder } = require('discord.js');
const { getInfractions } = require('../../utils/functions');

module.exports = {
    name: '!مخالفاتي',
    async execute(message) {
        const { guild, author } = message;
    // فقط المخالفات غير المسددة
    const all = await getInfractions(guild.id, author.id);
    const infractions = (Array.isArray(all) ? all : []).filter(i => !i.paid);
        const embed = new EmbedBuilder()
            .setTitle('مخالفاتك')
            .setColor(0xFFA500);
        if (infractions.length === 0) {
            embed.setDescription('لا توجد مخالفات غير مسددة.');
        } else {
            infractions.forEach(i => {
                embed.addFields({
                    name: `نوع: ${i.type}`,
                    value: `الغرامة: ${i.fine}`,
                    inline: false
                });
            });
        }
        message.reply({ embeds: [embed] });
    }
};