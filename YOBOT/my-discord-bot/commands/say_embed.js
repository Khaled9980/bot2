const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('say')
        .setDescription('🗣️ يجعل البوت يرسل رسالة احترافية داخل Embed')
        .addStringOption(option =>
            option.setName('العنوان')
                .setDescription('العنوان الذي تريد أن يظهر في أعلى الإمبد')
                .setRequired(true) 
        )
        .addStringOption(option =>
            option.setName('النص')
                .setDescription('النص الذي تريد أن يقوله البوت')
                .setRequired(true) // Req
        )
        .addStringOption(option =>
            option.setName('الصورة')
                .setDescription('رابط صورة (اختياري)')
                .setRequired(false) // Option
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),

    async execute(interaction) {
        const title = interaction.options.getString('العنوان');
        const text = interaction.options.getString('النص');
        const image = interaction.options.getString('الصورة');

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setAuthor({
                name: interaction.user.username,
                iconURL: interaction.user.displayAvatarURL({ dynamic: true })
            })
            .setTitle(title)
            .setDescription(`> ${text}`)
            .setFooter({
                text: `أُرسلت بواسطة ${interaction.user.tag}`,
                iconURL: interaction.user.displayAvatarURL()
            })
            .setTimestamp();

        if (image) embed.setImage(image);

        await interaction.reply({ content: '✅ تم إرسال الإمبد بنجاح!', ephemeral: true });
        await interaction.channel.send({ embeds: [embed] });
    }
};
