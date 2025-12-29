// This file contains commands for bank operations
// file unchanged placeholder to satisfy patch format
// Additional comments can be added here
const { EmbedBuilder, SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { removeBankFromUser, removeBankFromRole } = require('../../utils/functions');

module.exports = {
    name: '!ازالة',
    data: new SlashCommandBuilder()
        .setName('ازالة')
        .setDescription('إزالة مبلغ من البنك لشخص أو رتبة')
        .addIntegerOption(option => option.setName('amount').setDescription('المبلغ').setRequired(true))
        .addUserOption(option => option.setName('user').setDescription('المستخدم').setRequired(false))
        .addRoleOption(option => option.setName('role').setDescription('الرتبة').setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(input, args) {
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
                await removeBankFromUser(interaction.guild.id, user.id, amount);
                const embed = new EmbedBuilder()
                    .setTitle('إزالة من البنك')
                    .setDescription(`تمت إزالة ${amount} من بنك <@${user.id}>`)
                    .setColor(0xFF0000);
                return interaction.reply({ embeds: [embed], ephemeral: true });
            } else if (role) {
                await removeBankFromRole(interaction.guild, role.id, amount);
                const embed = new EmbedBuilder()
                    .setTitle('إزالة من البنك')
                    .setDescription(`تمت إزالة ${amount} من كل أعضاء رتبة <@&${role.id}>`)
                    .setColor(0xFF0000);
                return interaction.reply({ embeds: [embed], ephemeral: true });
            } else {
                return interaction.reply({ content: 'يرجى ذكر شخص أو رتبة.', ephemeral: true });
            }
        } else {
            const message = input;
            const { guild, mentions, member } = message;
            if (!member.permissions.has('Administrator')) return message.reply('يجب أن تكون أدمن.');
            const user = mentions.users.first();
            const role = mentions.roles.first();
            const amount = parseInt(args[1] || args[0]);
            if (isNaN(amount) || amount <= 0) return message.reply('يرجى إدخال مبلغ صحيح.');
            if (user) {
                await removeBankFromUser(guild.id, user.id, amount);
                const embed = new EmbedBuilder()
                    .setTitle('إزالة من البنك')
                    .setDescription(`تمت إزالة ${amount} من بنك <@${user.id}>`)
                    .setColor(0xFF0000);
                return message.reply({ embeds: [embed] });
            } else if (role) {
                await removeBankFromRole(guild, role.id, amount);
                const embed = new EmbedBuilder()
                    .setTitle('إزالة من البنك')
                    .setDescription(`تمت إزالة ${amount} من كل أعضاء رتبة <@&${role.id}>`)
                    .setColor(0xFF0000);
                return message.reply({ embeds: [embed] });
            } else {
                return message.reply('يرجى ذكر شخص أو رتبة.');
            }
        }
    }
};