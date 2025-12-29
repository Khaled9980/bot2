const { EmbedBuilder } = require('discord.js');
const { setSoldierRole } = require('../../utils/functions');

module.exports = {
    data: {
        name: 'تعيين-عسكري',
        description: 'تعيين رتبة العسكري',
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

            await interaction.deferReply({ ephemeral: true });

            const role = interaction.options.getRole('role');
            setSoldierRole(interaction.guild.id, role.id);

            const embed = new EmbedBuilder()
                .setTitle('تم تعيين رتبة العسكري')
                .setDescription(`تم تعيين <@&${role.id}> كرتبة العسكري.`)
                .setColor(0x00AE86);

            await interaction.editReply({ embeds: [embed] });

        } catch (error) {
            try {
                await interaction.editReply({
                    content: '❌ حدث خطأ أثناء تنفيذ الأمر.'
                });
            } catch (e) {
                // تجاهل الخطأ إذا فشل الرد
            }
        }
    }
};
