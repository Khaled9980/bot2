const { getCoins, setCoins } = require("../utils/coinHandler.js");

module.exports = {
  name: "!c",
  description: "تحويل YoCoin لشخص آخر (يدعم @mention أو ID)",
  async execute(message, args) {
    if (!args || args.length < 2) {
      return message.reply("❌ استخدم: !c <@المستخدم أو ID> <المبلغ>");
    }

    // support both: !c @user 100  or  !c userId 100
    // if args[1] is not a number, maybe the user typed: !c 100 (no mention) which is invalid
    const amount = parseInt(args[1]);
    if (isNaN(amount) || amount <= 0) {
      return message.reply("❌ المبلغ يجب أن يكون رقم أكبر من 0.");
    }

    let targetUser;

    // حاول جلب المستخدم من المنشن
    if (message.mentions.users.size > 0) {
      targetUser = message.mentions.users.first();
    } else {
      // حاول جلب المستخدم من السيرفر باستخدام ID
      // if args[0] looks like a number and args[1] is missing or not a number, prompt user
      if (!isNaN(parseInt(args[0])) && (isNaN(parseInt(args[1])))) {
        return message.reply('❌ لم تحدد المستلم. استخدم: !c <@المستخدم أو ID> <المبلغ>');
      }
      try {
        const member = await message.guild.members.fetch(args[0]);
        targetUser = member.user;
      } catch {
        return message.reply(
          "❌ لم أتمكن من العثور على المستخدم. تأكد من أنه موجود في السيرفر.",
        );
      }
    }

    // منع التحويل للبوتات
    if (message.author.bot || targetUser.bot) {
      return message.reply("❌ لا يمكن التحويل للبوتات أو من بوت.");
    }

    const senderId = message.author.id;
    const targetId = targetUser.id;

    if (senderId === targetId) {
      return message.reply("❌ لا يمكنك تحويل العملات لنفسك.");
    }

  const senderData = await getCoins(senderId);
  const receiverData = await getCoins(targetId);

    if (senderData.balance < amount) {
      return message.reply(
        `❌ رصيدك الحالي: ${senderData.balance} YoCoin. لا يمكنك تحويل ${amount} YoCoin.`,
      );
    }

    // حساب الضريبة 5%
    const tax = Math.ceil(amount * 0.05);
    const received = amount - tax;

    // تنفيذ التحويل
  senderData.balance -= amount;
  receiverData.balance += received;

  await setCoins(senderId, senderData);
  await setCoins(targetId, receiverData);

    message.reply(
      `✅ <@${senderId}> قام بتحويل ${amount} YoCoin إلى <@${targetId}>.`);
    
  },
};
