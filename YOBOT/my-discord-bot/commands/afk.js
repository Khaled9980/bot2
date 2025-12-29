const { SlashCommandBuilder, EmbedBuilder, Events } = require('discord.js');
const mongoose = require('mongoose');

// === قاعدة بيانات خفيفة جدًا ===
const afkSchema = new mongoose.Schema({
  userId: String,
  reason: String,
  since: Date
});
const Afk = mongoose.models.Afk || mongoose.model('Afk', afkSchema);

let eventRegistered = false; // ✅ عشان ما يكرر الحدث كل مرة

module.exports = {
  data: new SlashCommandBuilder()
    .setName('afk')
    .setDescription('تفعيل وضع AFK (بعذر اختياري)')
    .addStringOption(option =>
      option
        .setName('reason')
        .setDescription('سبب الغياب (اختياري)')
        .setRequired(false)
    ),

  async execute(interaction) {
    const reason = interaction.options.getString('reason') || 'بدون سبب';
    const userId = interaction.user.id;

    // حفظ الحالة
    await Afk.findOneAndUpdate(
      { userId },
      { reason, since: new Date() },
      { upsert: true }
    );

    const embed = new EmbedBuilder()
      .setColor('#2b2d31')
      .setTitle('😴 تم تفعيل وضع AFK')
      .setDescription(`> السبب: **${reason}**`)
      .setFooter({ text: interaction.user.username, iconURL: interaction.user.displayAvatarURL() })
      .setTimestamp();

    await interaction.reply({ embeds: [embed] });
  },

  setup(client) {
    // ✅ تأكد إن الحدث ما يتسجل أكثر من مرة
    if (eventRegistered) return;
    eventRegistered = true;

    client.on(Events.MessageCreate, async message => {
      if (message.author.bot) return;

      // 1️⃣ التحقق إذا الشخص نفسه AFK
      const afk = await Afk.findOne({ userId: message.author.id });
      if (afk) {
        await Afk.deleteOne({ userId: message.author.id });
        const back = new EmbedBuilder()
          .setColor('#43b581')
          .setDescription(`👋 مرحبًا بعودتك **${message.author.username}**! تم إلغاء حالة AFK.`);
        message.reply({ embeds: [back] });
      }

      // 2️⃣ إذا منشن أحد في AFK
      if (message.mentions.users.size > 0) {
        for (const user of message.mentions.users.values()) {
          const afkUser = await Afk.findOne({ userId: user.id });
          if (afkUser) {
            const minutes = Math.floor((Date.now() - afkUser.since.getTime()) / 60000);
            const timeStr = minutes > 0 ? `${minutes} دقيقة` : 'لحظات';
            const afkEmbed = new EmbedBuilder()
              .setColor('#faa61a')
              .setDescription(`💤 **${user.username}** في وضع AFK منذ ${timeStr}\n> السبب: **${afkUser.reason}**`);
            message.reply({ embeds: [afkEmbed] });
          }
        }
      }
    });
  }
};
