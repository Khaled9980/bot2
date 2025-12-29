const { EmbedBuilder, SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { addBankToUser, addBankToRole } = require('../../utils/functions');

module.exports = {
    name: '!اضافة',
    data: new SlashCommandBuilder()
        .setName('اضافة')
        .setDescription('إضافة مبلغ للبنك لشخص أو رتبة')
        .addIntegerOption(option => option.setName('amount').setDescription('المبلغ').setRequired(true))
        .addUserOption(option => option.setName('user').setDescription('المستخدم').setRequired(false))
        .addRoleOption(option => option.setName('role').setDescription('الرتبة').setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    // unified execute for both prefix (message) and slash (interaction)
    async execute(input, args) {
        // detect if this is an interaction (slash)
        const isInteraction = typeof input?.isChatInputCommand === 'function' && input.isChatInputCommand();
        if (isInteraction) {
            const interaction = input;
            if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
                return interaction.reply({ content: 'يجب أن تكون أدمن.', ephemeral: true });
            }
            const user = interaction.options.getUser('user');
            const role = interaction.options.getRole('role');
            const amount = interaction.options.getInteger('amount');
            if (!amount || isNaN(amount) || amount <= 0) return interaction.reply({ content: 'يرجى إدخال مبلغ صحيح.', ephemeral: true });
            if (user) {
                await addBankToUser(interaction.guild.id, user.id, amount);
                const embed = new EmbedBuilder()
                    .setTitle('إضافة للبنك')
                    .setDescription(`تمت إضافة ${amount} لبنك <@${user.id}>`)
                    .setColor(0x00AE86);
                return interaction.reply({ embeds: [embed], ephemeral: true });
            } else if (role) {
                await addBankToRole(interaction.guild, role.id, amount);
                const embed = new EmbedBuilder()
                    .setTitle('إضافة للبنك')
                    .setDescription(`تمت إضافة ${amount} لكل أعضاء رتبة <@&${role.id}>`)
                    .setColor(0x00AE86);
                return interaction.reply({ embeds: [embed], ephemeral: true });
            } else {
                return interaction.reply({ content: 'يرجى ذكر شخص أو رتبة.', ephemeral: true });
            }
        } else {
            // prefix message handling
            const message = input;
            const { guild, mentions, member } = message;
            if (!member.permissions.has('Administrator')) return message.reply('يجب أن تكون أدمن.');
            const user = mentions.users.first();
            const role = mentions.roles.first();
            const amount = parseInt(args[1] || args[0]);
            if (isNaN(amount) || amount <= 0) return message.reply('يرجى إدخال مبلغ صحيح.');
            if (user) {
                await addBankToUser(guild.id, user.id, amount);
                const embed = new EmbedBuilder()
                    .setTitle('إضافة للبنك')
                    .setDescription(`تمت إضافة ${amount} لبنك <@${user.id}>`)
                    .setColor(0x00AE86);
                return message.reply({ embeds: [embed] });
            } else if (role) {
                await addBankToRole(guild, role.id, amount);
                const embed = new EmbedBuilder()
                    .setTitle('إضافة للبنك')
                    .setDescription(`تمت إضافة ${amount} لكل أعضاء رتبة <@&${role.id}>`)
                    .setColor(0x00AE86);
                return message.reply({ embeds: [embed] });
            } else {
                return message.reply('يرجى ذكر شخص أو رتبة.');
            }
        }
    }
};