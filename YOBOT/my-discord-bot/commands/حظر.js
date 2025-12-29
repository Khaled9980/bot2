const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: '!حظر',
    data: new SlashCommandBuilder()
        .setName('حظر')
        .setDescription('حظر عضو من السيرفر')
        .addUserOption(option => option.setName('عضو').setDescription('العضو المراد حظره').setRequired(true))
        .addStringOption(option => option.setName('سبب').setDescription('سبب الحظر').setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
    async execute(message, args) {
        if (!message.member.permissions.has(PermissionFlagsBits.BanMembers)) return message.reply('ليس لديك صلاحية الحظر');
        const member = message.mentions.members.first();
        if (!member) return message.reply('يرجى منشن العضو المراد حظره');
        const reason = args.slice(1).join(' ') || 'بدون سبب';
        await member.ban({ reason });
        message.reply(`تم حظر ${member.user.tag} | السبب: ${reason}`);
    },
    async slashExecute(interaction) {
        const member = interaction.options.getUser('عضو');
        const reason = interaction.options.getString('سبب') || 'بدون سبب';
        const guildMember = await interaction.guild.members.fetch(member.id);
        await guildMember.ban({ reason });
        await interaction.reply({ content: `تم حظر ${member.tag} | السبب: ${reason}`, ephemeral: true });
    }
};
