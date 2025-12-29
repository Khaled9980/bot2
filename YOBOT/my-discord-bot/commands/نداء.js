const { SlashCommandBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, EmbedBuilder, PermissionsBitField } = require('discord.js');

async function sendCall(member, admin, channel, guild, reason) {
  const button = new ButtonBuilder()
    .setLabel('الذهاب للروم')
    .setStyle(ButtonStyle.Link)
    .setURL(`https://discord.com/channels/${guild.id}/${channel.id}`);
  const row = new ActionRowBuilder().addComponents(button);

  const embed = new EmbedBuilder()
    .setTitle('📢 تم استدعاؤك!')
    .setDescription(`لقد تم استدعاؤك من قبل **${admin.username}**`)
    .setColor('#ff9900')
    .setThumbnail(guild.iconURL({ dynamic: true }))
    .setImage(guild.bannerURL({ size: 1024 }))
    .addFields(
      { name: 'الروم:', value: `<#${channel.id}>`, inline: true },
      { name: 'السبب:', value: reason || 'لم يتم تحديد سبب', inline: false }
    )
    .setFooter({ text: guild.name, iconURL: guild.iconURL({ dynamic: true }) })
    .setTimestamp();

  try {
    await member.send({ embeds: [embed], components: [row] });
    return true;
  } catch (err) {
    console.error(err);
    return false;
  }
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('نداء')
    .setDescription('نداء عضو معين عبر رسالة خاصة')
    .addUserOption(option =>
      option.setName('عضو')
        .setDescription('اختر العضو الذي تريد مناداته')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('سبب')
        .setDescription('اكتب سبب النداء')
        .setRequired(false)
    ),

  // تنفيذ السلاش
  async execute(interaction) {
    if (!interaction.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return interaction.reply({ content: '❌ هذا الأمر متاح للإدمن فقط.', ephemeral: true });
    }

    const member = interaction.options.getUser('عضو');
    const reason = interaction.options.getString('سبب');
    const admin = interaction.user;
    const success = await sendCall(member, admin, interaction.channel, interaction.guild, reason);

    if (success) {
      await interaction.reply({ content: `✅ تم إرسال النداء إلى ${member.username}`, ephemeral: true });
    } else {
      await interaction.reply({ content: '❌ لم أتمكن من إرسال رسالة خاصة للعضو.', ephemeral: true });
    }
  },

  // تنفيذ البرفكس !نداء
  async executePrefix(message, args) {
    if (!message.member.permissions.has(PermissionsBitField.Flags.Administrator)) {
      return message.reply('❌ هذا الأمر متاح للإدمن فقط.');
    }

    const member = message.mentions.users.first();
    if (!member) return message.reply('❌ يرجى منشن العضو المراد مناداته.');

    const reason = args.slice(1).join(' ') || 'لم يتم تحديد سبب';
    const admin = message.author;
    const success = await sendCall(member, admin, message.channel, message.guild, reason);

    if (success) {
      message.reply(`✅ تم إرسال النداء إلى ${member.username}`);
    } else {
      message.reply('❌ لم أتمكن من إرسال رسالة خاصة للعضو.');
    }
  }
};
