const { getCoins, setCoins } = require('../utils/coinHandler');
const OWNER_ID = '713569360286842893';
const { CoinsModel } = require('../utils/db');

module.exports = {
  name: '!addcoins',
  async execute(message, args) {
    if (message.author.id !== OWNER_ID) return message.reply('ليس لديك صلاحية استخدام هذا الأمر.');

    let userId = args[0];
    const amount = parseInt(args[1]);
    if (!userId || isNaN(amount)) return message.reply('استخدم: !addcoins <ايدي اللاعب> <المبلغ>');

    // تحويل الـ mention إلى ID رقمي
    if (userId.startsWith('<@') && userId.endsWith('>')) {
        userId = userId.replace(/[<@!>]/g, '');
    }

    const data = await getCoins(userId);
    data.balance += amount;
    await setCoins(userId, data);
    await message.reply(`تم إضافة ${amount} YoCoin لـ <@${userId}>. الرصيد الجديد: ${data.balance}`);

    // Show DB stats instead of file
    try {
      const totalDocs = await CoinsModel.countDocuments();
    } catch (e) {
      await message.reply('تمت الإضافة لكن فشل جلب حالة DB للعملات.');
    }
  }
};
