const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    name: '!تايم',
    data: new SlashCommandBuilder()
        .setName('تايم')
        .setDescription('إعطاء تايم أوت لعضو')
        .addUserOption(option =>
            option.setName('عضو')
                .setDescription('العضو المراد إعطاؤه تايم أوت')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('مدة')
                .setDescription('المدة مثل: 30m أو 2h أو 1d')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),

    // 🌟 تحويل النص إلى دقائق
    parseDuration(durationInput) {
        let minutes = 0;
        const lower = durationInput.toLowerCase();

        if (lower.endsWith('d')) {
            const val = parseInt(lower.replace('d', ''));
            if (!isNaN(val)) minutes = val * 1440;
        } else if (lower.endsWith('h')) {
            const val = parseInt(lower.replace('h', ''));
            if (!isNaN(val)) minutes = val * 60;
        } else if (lower.endsWith('m')) {
            const val = parseInt(lower.replace('m', ''));
            if (!isNaN(val)) minutes = val;
        } else {
            const val = parseInt(lower);
            if (!isNaN(val)) minutes = val;
        }

        if (isNaN(minutes) || minutes < 1 || minutes > 10080) return null;
        return minutes;
    },

    // 🌐 تنسيق الوقت
    formatDuration(minutes) {
        let durationText = `${minutes} دقيقة.`;
        if (minutes >= 1440) {
            const days = Math.floor(minutes / 1440);
            const hours = Math.floor((minutes % 1440) / 60);
            durationText = `${days} يوم${hours ? ` و ${hours} ساعة` : ''}`;
        } else if (minutes >= 60) {
            const hours = Math.floor(minutes / 60);
            const mins = minutes % 60;
            durationText = `${hours} ساعة${mins ? ` و ${mins} دقيقة` : ''}`;
        }
        return durationText;
    },

    // ⚡ الأمر العادي !تايم
    async execute(message, args) {
        if (!message.guild) return message.reply('❌ لم أستطع العثور على السيرفر.');

        if (!message.member.permissions.has(PermissionFlagsBits.ModerateMembers))
            return message.reply('🚫 ليس لديك صلاحية التايم أوت.');

        const member = message.mentions.members.first();
        if (!member) return message.reply('⚠️ يرجى منشن العضو.');

        if (!args[1]) return message.reply('❗ يرجى تحديد المدة مثل: 10m أو 2h أو 1d');

        const minutes = this.parseDuration(args[1]);
        if (!minutes) return message.reply('❗ مدة غير صحيحة. المدة بين 1 دقيقة و7 أيام.');

        // تحقق من رتبة البوت
        const botMember = message.guild.members.cache.get(message.client.user.id);
        if (!botMember) return message.reply('❌ لم أتمكن من الوصول إلى بيانات البوت.');
        if (member.roles.highest.position >= botMember.roles.highest.position)
            return message.reply('❌ لا يمكن تواقيف هذا العضو لأن رتبته أعلى أو مساوية للبوت.');

        try {
            await member.timeout(minutes * 60 * 1000, `تايم أوت من قبل ${message.author.tag}`);
            const durationText = this.formatDuration(minutes);
            message.channel.send(`✅ تم إعطاء تايم أوت لـ ${member.user.tag} لمدة ${durationText}`);
        } catch (err) {
            console.error(err);
            message.reply('❌ حدث خطأ أثناء إعطاء التايم أوت.');
        }
    },

    // ⚡ سلاش كوماند /تايم
    async slashExecute(interaction) {
        const guild = interaction.guild;
        if (!guild) return interaction.reply({ content: '❌ لم أستطع العثور على السيرفر.', ephemeral: true });

        const user = interaction.options.getUser('عضو');
        let member;
        try {
            member = await guild.members.fetch(user.id);
        } catch {
            return interaction.reply({ content: '⚠️ لم أستطع إيجاد العضو في السيرفر.', ephemeral: true });
        }

        const durationInput = interaction.options.getString('مدة');
        const minutes = this.parseDuration(durationInput);
        if (!minutes) return interaction.reply({ content: '❗ مدة غير صحيحة. المدة بين 1 دقيقة و7 أيام.', ephemeral: true });

        if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers))
            return interaction.reply({ content: '🚫 ليس لديك صلاحية التايم أوت.', ephemeral: true });

        const botMember = guild.members.cache.get(interaction.client.user.id);
        if (!botMember) return interaction.reply({ content: '❌ لم أتمكن من الوصول إلى بيانات البوت.', ephemeral: true });
        if (member.roles.highest.position >= botMember.roles.highest.position)
            return interaction.reply({ content: '❌ لا يمكن تواقيف هذا العضو لأن رتبته أعلى أو مساوية للبوت.', ephemeral: true });

        try {
            await member.timeout(minutes * 60 * 1000, `تايم أوت من قبل ${interaction.user.tag}`);
            const durationText = this.formatDuration(minutes);
            interaction.reply({ content: `✅ تم إعطاء تايم أوت لـ ${member.user.tag} لمدة ${durationText}`, ephemeral: false });
        } catch (err) {
            console.error(err);
            interaction.reply({ content: '❌ حدث خطأ أثناء إعطاء التايم أوت.', ephemeral: true });
        }
    }
};
