module.exports = {
  name: '!ping',
  description: 'يعرض سرعة استجابة البوت',
  async execute(message) {
    const sent = await message.channel.send('Pinging...');
    const ping = sent.createdTimestamp - message.createdTimestamp;
    sent.edit(`Pong! سرعة الاستجابة: ${ping}ms`);
  }
};
