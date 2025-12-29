module.exports = {
  name: '!help',
  description: 'يعرض جميع أوامر البوت في رسالة خاصة',
  async execute(message) {
    const helpText = `
**أوامر البوت:**

!coin - عرض رصيد العملة
!ping - سرعة استجابة البوت
!profile - عرض بروفايل العملة
!مخالفة - إصدار مخالفة
!رصيد - رصيد البنك
!ايداع - إيداع في البنك
!سحب - سحب من البنك
!تحويل @user <مبلغ> - تحويل من بنكك لبنك شخص آخر
... وغيرهم حسب إضافاتك
`;
      await message.reply({ content: helpText, ephemeral: true });
    }
  }

