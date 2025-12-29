const os = require("os");

module.exports = {
  name: "!pc",
  description: "يعرض استهلاك موارد البوت فقط",
  async execute(message) {
    try {
      const memoryUsage = process.memoryUsage();
      const cpuUsage = process.cpuUsage();

      const formatBytes = (bytes) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;
      const formatMicroseconds = (microseconds) =>
        `${(microseconds / 1000000).toFixed(2)}s`;

      const embed = {
        color: 0x00ff99,
        title: "🧠 مراقبة أداء البوت",
        fields: [
          {
            name: "📦 استهلاك الذاكرة (RAM)",
            value: `RSS: ${formatBytes(memoryUsage.rss)}\nHeap Used: ${formatBytes(memoryUsage.heapUsed)}\nHeap Total: ${formatBytes(memoryUsage.heapTotal)}\nExternal: ${formatBytes(memoryUsage.external)}`,
            inline: false,
          },
          {
            name: "⚙️ استهلاك المعالج (CPU)",
            value: `User Time: ${formatMicroseconds(cpuUsage.user)}\nSystem Time: ${formatMicroseconds(cpuUsage.system)}\nعدد الأنوية: ${os.cpus().length}`,
            inline: false,
          },
          {
            name: "🕓 معلومات إضافية",
            value: `مدة التشغيل: ${Math.floor(process.uptime())} ثانية`,
            inline: false,
          },
        ],
        footer: { text: `تم التحديث: ${new Date().toLocaleString("ar-SA")}` },
        timestamp: new Date(),
      };

      await message.channel.send({ embeds: [embed] });
    } catch (error) {
      console.error("Error in !pc command:", error);
      message.reply("❌ حدث خطأ أثناء جلب معلومات الأداء!");
    }
  },
};
