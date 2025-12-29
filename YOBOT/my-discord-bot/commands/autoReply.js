const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, Events } = require("discord.js");
const mongoose = require("mongoose");

// 🧠 نموذج قاعدة البيانات
const autoReplySchema = new mongoose.Schema({
  guildId: String,
  trigger: String,
  reply: String,
  addedBy: String,
  addedByTag: String,
  date: { type: Date, default: Date.now }
});
const AutoReply = mongoose.models.AutoReply || mongoose.model("AutoReply", autoReplySchema);

//
// 🔹 أمر /اضافه_رد
//
const addCommand = new SlashCommandBuilder()
  .setName("اضافه_رد")
  .setDescription("إضافة رد تلقائي مخصص للسيرفر (خاص للأدمن)")
  .addStringOption(opt =>
    opt.setName("كلمه")
      .setDescription("الكلمة اللي تبي البوت يرد عليها")
      .setRequired(true)
  )
  .addStringOption(opt =>
    opt.setName("رد")
      .setDescription("الرد اللي يكتبه البوت عند رؤية الكلمة")
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

async function executeAdd(interaction) {
  const trigger = interaction.options.getString("كلمه").toLowerCase();
  const reply = interaction.options.getString("رد");
  const guildId = interaction.guild.id;

  const existing = await AutoReply.findOne({ guildId, trigger });
  if (existing) {
    existing.reply = reply;
    existing.addedBy = interaction.user.id;
    existing.addedByTag = interaction.user.tag;
    await existing.save();
    return interaction.reply(`✅ تم تحديث الرد على الكلمة **${trigger}**.`);
  }

  const newReply = new AutoReply({
    guildId,
    trigger,
    reply,
    addedBy: interaction.user.id,
    addedByTag: interaction.user.tag
  });
  await newReply.save();

  await interaction.reply(`✅ تم إضافة رد جديد!\nعند كتابة **${trigger}** سيرد البوت بـ **${reply}**`);
}

//
// 🔹 أمر /حذف_رد
//
const deleteCommand = new SlashCommandBuilder()
  .setName("حذف_رد")
  .setDescription("حذف رد تلقائي من السيرفر (خاص للأدمن)")
  .addStringOption(opt =>
    opt.setName("كلمه")
      .setDescription("الكلمة اللي تبي تحذف ردها")
      .setRequired(true)
  )
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

async function executeDelete(interaction) {
  const trigger = interaction.options.getString("كلمه").toLowerCase();
  const guildId = interaction.guild.id;

  const deleted = await AutoReply.findOneAndDelete({ guildId, trigger });
  if (!deleted) return interaction.reply(`⚠️ ما فيه رد مسجل للكلمة **${trigger}**.`);
  return interaction.reply(`🗑️ تم حذف الرد على الكلمة **${trigger}** بنجاح.`);
}

//
// 🔹 أمر /قائمة_الردود
//
const listCommand = new SlashCommandBuilder()
  .setName("قائمة_الردود")
  .setDescription("عرض جميع الردود التلقائية المسجلة في هذا السيرفر")
  .setDefaultMemberPermissions(PermissionFlagsBits.Administrator);

async function executeList(interaction) {
  const guildId = interaction.guild.id;
  const replies = await AutoReply.find({ guildId });

  if (replies.length === 0) {
    return interaction.reply("📭 لا يوجد أي ردود مسجلة في هذا السيرفر حتى الآن.");
  }

  const embed = new EmbedBuilder()
    .setTitle("📜 قائمة الردود التلقائية")
    .setColor("Blue")
    .setTimestamp();

  replies.forEach((r, i) => {
    embed.addFields({
      name: `${i + 1}. ${r.trigger}`,
      value: `💬 **${r.reply}**\n👤 أضيف بواسطة: <@${r.addedBy}> (${r.addedByTag})`,
    });
  });

  await interaction.reply({ embeds: [embed] });
}

//
// 🔹 حدث الرسائل (تشغيل الردود التلقائية)
//
async function messageHandler(message) {
  if (message.author.bot || !message.guild) return;

  const data = await AutoReply.findOne({
    guildId: message.guild.id,
    trigger: message.content.toLowerCase()
  });

  if (data) {
    await message.channel.send(data.reply).catch(() => {});
  }
}

//
// 🔹 تصدير كل شيء
//
module.exports = {
  commands: [
    { data: addCommand, execute: executeAdd },
    { data: deleteCommand, execute: executeDelete },
    { data: listCommand, execute: executeList },
  ],
  name: Events.MessageCreate,
  async executeEvent(message) {
    await messageHandler(message);
  }
};
