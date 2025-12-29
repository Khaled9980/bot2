module.exports = {
  name: 'avatar',
  description: 'عرض صورة بروفايلك أو بروفايل شخص آخر',
  async execute(message, args, client) {
    const user = message.mentions.users.first() || message.author;
    message.reply({ content: user.displayAvatarURL({ dynamic: true, size: 1024 }) });
  }
};
