const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

// دالة تولد الإيمبد
function getHelpEmbed() {
  return new EmbedBuilder()
    .setTitle('أوامر البوت')
    .setDescription(`\`\`\`
!ping - سرعة استجابة البوت
!avatar - عرض صورة
!profile - عرض بروفايل العملة
!daily - الحصول على المكافأة اليومية
!coin - عرض رصيد العملة
!c - تحويل كوينز
!تكلم - يفك تايم اوت
!تايم - تايم اوت لشخص
!مسح <عدد> - مسح الرسائل
!قفل - قفل الروم
!فتح - فتح الروم
!حظر @user - حظر مستخدم
!فك_حظر @user - إلغاء الحظر
!رصيد - عرض رصيد البنك
!ايداع <مبلغ> - إيداع مبلغ
!سحب <مبلغ> - سحب مبلغ
!تحويل @user <مبلغ> - تحويل مبلغ
!مخالفة @user - إصدار مخالفة
!مخالفاتي - عرض مخالفاتك
!تسديد - تسديد مخالفة
/add-money @user <مبلغ> - إضافة مبلغ لرصيد مستخدم
/remove-money @user <مبلغ> - إزالة مبلغ من رصيد مستخدم
/add-infraction-type <اسم> - إضافة نوع مخالفة جديد
/remove-infraction-type <اسم> - إزالة نوع مخالفة
\`\`\``)
    .setColor(0x3498db);
}

// تصدير الكوماند
module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('يعرض جميع أوامر البوت في رسالة ايمبد مخفية'),

  async execute(interaction) {
    await interaction.reply({ embeds: [getHelpEmbed()], ephemeral: true });
  },

  async executePrefix(message) {
    await message.reply({ embeds: [getHelpEmbed()] });
  }
};