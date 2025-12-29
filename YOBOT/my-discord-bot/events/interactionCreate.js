const { InteractionType, ActionRowBuilder, ButtonBuilder, StringSelectMenuBuilder, ComponentType } = require('discord.js');
const bankCommands = require('../commands/bank');
const infractionCommands = require('../commands/infractions');
const soldierCommand = require('../commands/admin/تعيين-عسكري');
const stopCommand = require('../commands/admin/تعيين-ايقاف');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction, client) {
        if (interaction.isChatInputCommand()) {
            // Handle slash commands
            if (interaction.commandName === 'تعيين-عسكري') {
                await soldierCommand.execute(interaction);
            } else if (interaction.commandName === 'تعيين-ايقاف') {
                await stopCommand.execute(interaction);
            }
        } else if (interaction.type === InteractionType.MessageComponent) {
                // Handle dropdowns for infractions
                if (interaction.isStringSelectMenu() && interaction.customId.startsWith('pay_infraction_select_')) {
                    // ensure only the command invoker can use this menu
                    const parts = interaction.customId.split('_');
                    const ownerId = parts[parts.length - 1];
                    if (interaction.user.id !== ownerId) {
                        return interaction.reply({ content: 'هذا الاختيار ليس لك.', ephemeral: true });
                    }
                    if (!interaction.values.length) return;
                    const selectedId = interaction.values[0];
                    const { readGuildData, writeGuildData } = require('../utils/jsonHandler');
                    const guildId = interaction.guild.id;
                    const userId = interaction.user.id;
                    const data = await readGuildData(guildId);
                    // helper to disable components on the original message (single-use)
                    const disableComponentsFromMessage = async (msg) => {
                        try {
                            const full = msg.fetch ? await msg.fetch() : msg;
                            const rows = full.components.map(r => {
                                const rb = new ActionRowBuilder();
                                const comps = r.components.map(c => {
                                    if (c.type === ComponentType.Button) return ButtonBuilder.from(c).setDisabled(true);
                                    if (c.type === ComponentType.StringSelect) return StringSelectMenuBuilder.from(c).setDisabled(true);
                                    return c;
                                });
                                rb.addComponents(comps);
                                return rb;
                            });
                            await full.edit({ components: rows }).catch(() => {});
                        } catch (e) {
                            // ignore
                        }
                    };
                    const infraction = (data.users[userId] && Array.isArray(data.users[userId].infractions))
                        ? data.users[userId].infractions.find(i => i.id === selectedId && !i.paid)
                        : null;
                    if (!infraction) {
                        await writeGuildData(guildId, data); // إجبار التحديث حتى لو لم يجد مخالفة
                        await interaction.reply({ embeds: [
                            { title: 'تعذر التسديد', description: 'لا توجد مخالفة غير مسددة.', color: 0xFF0000 }
                        ], ephemeral: true });
                        // disable components so no one can reuse
                        await disableComponentsFromMessage(interaction.message);
                        return;
                    }
                    let fine = infraction.fine;
                        if (data.users[userId].bank >= fine) {
                            data.users[userId].bank -= fine;
                            infraction.paid = true;
                            await writeGuildData(guildId, data);
                            // بعد التسديد: إذا كانت رتبة الإيقاف موجودة وعدد المخالفات غير المسددة ≤ 3 فقم بإزالة الرتبة
                            try {
                                const { getSettings } = require('../utils/functions');
                                const settings = await getSettings(guildId);
                                if (settings && settings.stopRoleId) {
                                    const member = await interaction.guild.members.fetch(userId).catch(() => null);
                                    const unpaid = (data.users[userId] && Array.isArray(data.users[userId].infractions))
                                        ? data.users[userId].infractions.filter(i => !i.paid)
                                        : [];
                                    const limit = (settings && typeof settings.infractionsLimit === 'number') ? settings.infractionsLimit : 3;
                                    if (member && unpaid.length <= limit && member.roles.cache.has(settings.stopRoleId)) {
                                        await member.roles.remove(settings.stopRoleId).catch(() => {});
                                    }
                                }
                            } catch (e) {
                                // ignore role removal errors
                            }
                        await interaction.reply({
                            embeds: [
                                {
                                    title: 'تم تسديد المخالفة',
                                    description: `تم تسديد مخالفة بنجاح من البنك فقط.`,
                                    color: 0x00AE86,
                                    fields: [
                                        { name: 'البنك', value: `${data.users[userId].bank}`, inline: true },
                                        { name: 'نوع المخالفة', value: infraction.type, inline: false },
                                        { name: 'الغرامة', value: `${infraction.fine}`, inline: true },
                                        { name: 'مدفوعة', value: 'نعم', inline: true }
                                    ]
                                }
                            ],
                            ephemeral: true
                        });
                        // disable the components on the original message so it's single-use
                        await disableComponentsFromMessage(interaction.message);
                        } else {
                        await writeGuildData(guildId, data); // إجبار التحديث حتى لو لم يسدد
                        await interaction.reply({
                            embeds: [
                                {
                                    title: 'تعذر التسديد',
                                    description: 'لا يوجد رصيد كافي في البنك لتسديد المخالفة.',
                                    color: 0xFF0000
                                }
                            ],
                            ephemeral: true
                        });
                        // disable the components so it's single-use
                        await disableComponentsFromMessage(interaction.message);
                    }
                } else if (interaction.isButton() && interaction.customId.startsWith('pay_infraction_btn_')) {
                    // only allow the original invoker to press
                    const parts = interaction.customId.split('_');
                    const ownerId = parts[parts.length - 1];
                    if (interaction.user.id !== ownerId) {
                        return interaction.reply({ content: 'هذا الزر ليس لك.', ephemeral: true });
                    }
                    // Buttons are no-op because the select handles the chosen id; reply politely
                    return interaction.reply({ content: 'اضغط على القائمة لاختيار المخالفة ثم اضغط تسديد.', ephemeral: true });
                } else {
                    await infractionCommands.handleDropdown(interaction);
                }
        }
    }
};