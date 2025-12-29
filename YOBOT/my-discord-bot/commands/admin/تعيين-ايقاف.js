const { EmbedBuilder } = require('discord.js');
const { setStopRole } = require('../../utils/functions');

module.exports = {
    data: {
        name: 'تعيين-ايقاف',
        description: 'تعيين رتبة ايقاف خدمات',
        options: [
            {
                name: 'role',
                type: 8,
                description: 'الرتبة',
                required: true
            }
        ]
    },

    async execute(interaction) {
        try {
            // 🔒 تحقق من صلاحية الأدمن
            if (!interaction.member.permissions.has('Administrator')) {
                return interaction.reply({
                    content: '❌ ليس لديك صلاحية استخدام هذا الأمر.',
                    ephemeral: true
                });
            }

            const role = interaction.options.getRole('role');
            setStopRole(interaction.guild.id, role.id);

            const embed = new EmbedBuilder()
                .setTitle('تم تعيين رتبة الإيقاف')
                .setDescription(`تم تعيين <@&${role.id}> كرتبة الإيقاف.`)
                .setColor(0x00AE86);

            await interaction.reply({ embeds: [embed], ephemeral: true });

        } catch (error) {
            try {
                await interaction.reply({
                    content: '❌ حدث خطأ أثناء تنفيذ الأمر.',
                    ephemeral: true
                });
            } catch (e) {
                // تجاهل الخطأ إذا فشل الرد
            }
        }
    }
};
