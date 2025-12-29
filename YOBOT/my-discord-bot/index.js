
require('dotenv').config();
const multer = require('multer');
const { getCoins, saveCoins } = require("./utils/coinHandler"); // ملف الكوينز
// Global handlers to surface silent crashes during development
process.on('uncaughtException', (err) => {
  console.error('uncaughtException:', err && (err.stack || err.message) || err);
});
process.on('unhandledRejection', (reason, p) => {
  console.error('unhandledRejection at:', p, 'reason:', reason && (reason.stack || reason));
});
process.on('exit', (code) => { console.log('process exiting with code', code); });
const { Client, GatewayIntentBits, Collection, REST, Routes, ButtonBuilder, ActionRowBuilder, ButtonStyle } = require('discord.js');
const fs = require('fs');
const path = require('path');
const { GuildModel } = require('./utils/db');


// --- lightweight in-memory buffer for stats batching ---
const statsBuffer = new Map(); // guildId -> { incPath: count }
function hourKeyForDate(d) {
    // returns YYYYMMDDHH
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    const hh = String(d.getUTCHours()).padStart(2, '0');
    return `${yyyy}${mm}${dd}${hh}`;
}

function bufferInc(guildId, prefix, key, delta = 1) {
    if (!guildId) return;
    let map = statsBuffer.get(guildId);
    if (!map) { map = {}; statsBuffer.set(guildId, map); }
    const p = `${prefix}.${key}`; // e.g., 'h.2025101319' or 'j.2025101319'
    map[p] = (map[p] || 0) + delta;
}

// flush buffer to MongoDB every few seconds (bulkWrite for low resource usage)
// default flush interval increased to 15s to reduce DB pressure; override via STATS_FLUSH_INTERVAL_MS
const FLUSH_INTERVAL = parseInt(process.env.STATS_FLUSH_INTERVAL_MS || '15000', 10);

// helper to prepare and flush the current statsBuffer to MongoDB (returns summary)
async function flushStatsBuffer() {
  if (statsBuffer.size === 0) return { ok: true, flushed: 0 };
  // snapshot current buffer to avoid mutating it while building ops
  const entries = Array.from(statsBuffer.entries()).map(([gid, map]) => [String(gid), Object.assign({}, map)]);
  const ops = [];
  const guildIds = [];
  for (const [guildId, map] of entries) {
    const incObj = {};
    for (const [k, v] of Object.entries(map)) {
      incObj[`data.stats.${k}`] = v;
    }
    if (Object.keys(incObj).length === 0) continue;
    ops.push({ updateOne: { filter: { _id: String(guildId) }, update: { $inc: incObj }, upsert: true } });
    guildIds.push(String(guildId));
  }
  if (ops.length === 0) return { ok: true, flushed: 0 };
  try {
    if (String(process.env.NODE_ENV || '').toLowerCase() !== 'production' || !!process.env.DEBUG) {
      console.debug(`[stats] flushing ${ops.length} ops for ${guildIds.length} guild(s):`, guildIds.slice(0,10));
    }
    await GuildModel.bulkWrite(ops, { ordered: false });

    // on success, subtract the snapshot amounts from the live buffer (preserve new increments that arrived during the write)
    for (const [guildId, snapshotMap] of entries) {
      const liveMap = statsBuffer.get(guildId);
      if (!liveMap) continue;
      for (const [k, v] of Object.entries(snapshotMap)) {
        const cur = Number(liveMap[k] || 0) - Number(v || 0);
        if (cur > 0) liveMap[k] = cur;
        else delete liveMap[k];
      }
      if (Object.keys(liveMap).length === 0) statsBuffer.delete(guildId);
    }

    return { ok: true, flushed: ops.length, guilds: guildIds };
  } catch (e) {
    console.error('Failed to bulkWrite stats:', e && e.message ? e.message : e);
    // do not clear or mutate the live buffer so data isn't lost; we'll retry on next flush
    return { ok: false, error: String(e && e.message ? e.message : e) };
  }
}

setInterval(() => flushStatsBuffer().catch(e=>{ /* swallow */ }), FLUSH_INTERVAL);

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildMembers
    ]
});

client.commands = new Collection();

// ------------------- تحميل الأوامر -------------------
const commands = [];
function loadCommands(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            loadCommands(fullPath);
        } else if (file.endsWith('.js')) {
            const command = require(fullPath);
            if (command.data && command.execute) {
                client.commands.set(command.data.name, command);
                commands.push(command.data);
            }
        }
    }
}
loadCommands(path.join(__dirname, 'commands'));

for (const [name, command] of client.commands) {
  if (typeof command.setup === 'function') {
    command.setup(client);
  }
}

// ------------------- تسجيل Slash Commands -------------------
const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);
const CLIENT_ID = process.env.CLIENT_ID;
rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands })
    .then(() => console.log('✅ تم تسجيل جميع أوامر الـ Slash!'))
    .catch(console.error);

// ------------------- تحميل الأحداث -------------------
const eventFiles = fs.readdirSync(path.join(__dirname, 'events')).filter(file => file.endsWith('.js'));
for (const file of eventFiles) {
    const event = require(`./events/${file}`);
    if (event.once) {
        client.once(event.name, (...args) => event.execute(...args, client));
    } else {
        client.on(event.name, (...args) => event.execute(...args, client));
    }
}

// ------------------- معالجة تفاعلات Slash -------------------
client.on('interactionCreate', async interaction => {
    if (!interaction.isChatInputCommand()) return;
    const command = client.commands.get(interaction.commandName);
    if (!command) return;
    try {
        await command.execute(interaction);
    } catch (error) {
        console.error(error);
        await interaction.reply({ content: '❌ حدث خطأ أثناء تنفيذ الأمر.', ephemeral: true });
    }
});

// ------------------- معالجة الرسائل بالـ prefix -------------------
const messageHandler = require('./commands/messageHandler');
client.on('messageCreate', async (message) => {
    try {
        // increment hourly counter for messages for this guild (buffered)
        if (message.guild) {
            const hk = hourKeyForDate(new Date());
            try { bufferInc(message.guild.id, 'h', hk, 1); } catch (e) { /* ignore */ }
        }
    } catch (e) {}
    await messageHandler(message);
});

// member join/leave tracking
client.on('guildMemberAdd', async (member) => {
    try {
        const hk = hourKeyForDate(new Date());
        try { bufferInc(member.guild.id, 'j', hk, 1); } catch (e) { /* ignore */ }
    } catch (e) {}
});

client.on('guildMemberRemove', async (member) => {
    try {
        const hk = hourKeyForDate(new Date());
        try { bufferInc(member.guild.id, 'l', hk, 1); } catch (e) { /* ignore */ }
    } catch (e) {}
});

// ------------------- دالة لتعيين حالة البوت -------------------
function setBotPresence() {
    try {
        const guilds = client.guilds.cache.size;
        let users = 0;
        client.guilds.cache.forEach(guild => {
            users += guild.memberCount || 0;
        });

        client.user.setPresence({
            activities: [{
                name: `${guilds} سيرفر | ${users} لاعب`,
                type: 0 // Playing
            }],
            status: 'online'
        });
    } catch (error) {
        console.error('خطأ في تحديث حالة البوت:', error);
    }
}

// ------------------- عند تشغيل البوت -------------------
client.on('clientReady', () => {

    console.log(`✅ تم تسجيل الدخول كبوت: ${client.user.tag}`);

    setBotPresence(); // تعيين الحالة فورًا
    setInterval(setBotPresence, 3 * 60 * 1000); // تحديث كل 3 دقائق
});


