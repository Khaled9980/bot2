const {
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
} = require("discord.js");
const { addInfraction, getSettings, checkStopRole } = require("../../utils/functions");
const { readGuildData } = require("../../utils/jsonHandler");

module.exports = {
    name: "!مخالفة",
    async execute(message) {
        const { guild, author, mentions } = message;
        const settings = await getSettings(guild.id);

        // تحقق من صلاحية المستخدم
        if (!settings.soldierRoleId || !message.member.roles.cache.has(settings.soldierRoleId)) {
            return message.reply("ليس لديك صلاحية إصدار المخالفات.");
        }

        const user = mentions.users.first();
        if (!user) return message.reply("يرجى ذكر المستخدم.");

        const data = await readGuildData(guild.id);
        const infractionTypes = Array.isArray(data.infractionTypes) ? data.infractionTypes : [];
        if (infractionTypes.length === 0) return message.reply("لا يوجد أنواع مخالفات في هذا السيرفر.");

        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId(`infractionType_${user.id}_${author.id}`)
            .setPlaceholder("اختر نوع المخالفة")
            .addOptions(
                infractionTypes.map((t) => ({
                    label: t.label,
                    value: t.value,
                }))
            );

        const row = new ActionRowBuilder().addComponents(selectMenu);

        const embed = new EmbedBuilder()
            .setTitle("إصدار مخالفة")
            .setDescription(`اختر نوع المخالفة لـ <@${user.id}>`)
            .setFooter({ text: `الأمر المستخدم: ${message.usedCommand || '!مخالفة'}` })
            .setColor(0xffa500);

        await message.reply({ embeds: [embed], components: [row] });
    },

    async handleDropdown(interaction) {
        if (!interaction.customId.startsWith("infractionType_")) return;

        const [_, userId, ownerId] = interaction.customId.split("_");
        const type = interaction.values[0];

        // السماح فقط لصاحب الأمر بالضغط
        if (interaction.user.id !== ownerId) {
            return interaction.reply({
                content: "هذا الزر مخصص فقط لصاحب الأمر.",
                ephemeral: true,
            });
        }

        const data = await readGuildData(interaction.guild.id);
        const infractionTypes = Array.isArray(data.infractionTypes) ? data.infractionTypes : [];
        const infType = infractionTypes.find((t) => t.value === type);
        if (!infType) return;

        const settings = await getSettings(interaction.guild.id);
        if (!settings.soldierRoleId || !interaction.member.roles.cache.has(settings.soldierRoleId)) {
            return interaction.reply({
                content: "ليس لديك صلاحية إصدار المخالفات.",
                ephemeral: true,
            });
        }

        // إضافة المخالفة
        await addInfraction(
            interaction.guild.id,
            userId,
            interaction.user.id,
            type,
            infType.fine
        );

        // تعطيل القائمة بعد أول اختيار
        try {
            const oldRow = interaction.message.components[0];
            const menu = StringSelectMenuBuilder.from(oldRow.components[0]);
            menu.setDisabled(true);

            const newRow = new ActionRowBuilder().addComponents(menu);
            await interaction.update({ components: [newRow] }); // ✅ update بدلاً من reply
        } catch (e) {
            console.error("Failed to disable menu:", e);
        }

        // إعطاء رتبة الإيقاف إذا تجاوز المخالفات
        const member = interaction.guild.members.cache.get(userId);
        if (member) await checkStopRole(interaction.guild.id, userId, member);

        // إرسال Embed جديد لتفاصيل المخالفة
        const usedCmd = interaction.message?.embeds?.[0]?.footer?.text?.replace(/^الأمر المستخدم:\s*/, '') || '!مخالفة';

        await interaction.followUp({
            embeds: [
                new EmbedBuilder()
                    .setTitle("تم إصدار مخالفة")
                    .setColor(0xff0000)
                    .addFields(
                        { name: "العسكري", value: `<@${interaction.user.id}>`, inline: true },
                        { name: "المخالف", value: `<@${userId}>`, inline: true },
                        { name: "نوع المخالفة", value: `${type}`, inline: true },
                        { name: "الغرامة", value: `${infType.fine}`, inline: true },
                        { name: "التاريخ", value: `<t:${Math.floor(Date.now() / 1000)}:f>`, inline: false }
                    )
            ],
        
        });
    },
};
