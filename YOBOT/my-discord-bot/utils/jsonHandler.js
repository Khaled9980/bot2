const fs = require('fs');
const path = require('path');
const { GuildModel } = require('./db');
const dataDir = path.join(__dirname, '../data');

function getGuildFile(guildId) {
    return path.join(dataDir, `${guildId}.json`);
}

function ensureDataDir() {
    try {
        if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    } catch (e) {
        // ignore
    }
}

function ensureDefaultData() {
    return {
        settings: { soldierRoleId: null, stopRoleId: null },
        infractionTypes: [
            { label: "تجاوز السرعة", value: "تجاوز السرعة", fine: 500 },
            { label: "قطع الاشارة", value: "قطع الاشارة", fine: 500 },
            { label: "قياده من دون رخصه  / لوحه", value: "قياده من دون رخصه  / لوحه", fine: 2500 },
            { label: "تفحيط ", value: "تفحيط", fine: 2000 },
            { label: "الوقوف الخاطئ", value: "الوقوف الخاطئ", fine: 100 }
        ],
        users: {},
        infractions: [],
        // list of command names (prefix or slash identifiers) disabled for this guild
        disabledCommands: [],
        // aliases: mapping alias -> canonical command name
        commandAliases: {},
        // role-based restrictions: mapping canonical command name -> array of roleIds that are NOT allowed to use the command
        commandRoleRestrictions: {}
    };
}

// DB-only read
async function readGuildData(guildId) {
    try {
        const doc = await GuildModel.findById(guildId).lean();
        if (doc && doc.data) {
            const data = Object.assign({}, ensureDefaultData(), doc.data);
            if (!Array.isArray(data.infractionTypes) || data.infractionTypes.length === 0) data.infractionTypes = ensureDefaultData().infractionTypes;
            return data;
        }
    } catch (e) {
        // DB error -> fall through to default
    }
    return ensureDefaultData();
}

// DB-only write
async function writeGuildData(guildId, data) {
    try {
        await GuildModel.findByIdAndUpdate(guildId, { data }, { upsert: true, setDefaultsOnInsert: true });
    } catch (e) {
        console.error('Failed to write guild data to MongoDB', e);
        throw e;
    }
}

module.exports = { readGuildData, writeGuildData };