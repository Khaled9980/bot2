const { readGuildData, writeGuildData } = require("./jsonHandler");
const { EmbedBuilder } = require("discord.js");

async function getBalances(guildId, userId) {
    const data = await readGuildData(guildId);
    if (!data.users[userId]) {
        data.users[userId] = { cash: 0, bank: 0 };
        await writeGuildData(guildId, data);
    }
    return data.users[userId];
}

async function deposit(guildId, userId, amount) {
    const data = await readGuildData(guildId);
    if (!data.users[userId]) data.users[userId] = { cash: 0, bank: 0 };
    if (data.users[userId].cash < amount) return false;
    data.users[userId].cash -= amount;
    data.users[userId].bank += amount;
    await writeGuildData(guildId, data);
    return true;
}

async function withdraw(guildId, userId, amount) {
    const data = await readGuildData(guildId);
    if (!data.users[userId]) data.users[userId] = { cash: 0, bank: 0 };
    if (data.users[userId].bank < amount) return false;
    data.users[userId].bank -= amount;
    data.users[userId].cash += amount;
    await writeGuildData(guildId, data);
    return true;
}

async function addInfraction(guildId, userId, issuerId, type, fine) {
    const data = await readGuildData(guildId);
    if (!data.users) data.users = {};
    if (!data.users[userId])
        data.users[userId] = { cash: 0, bank: 0, infractions: [] };
    if (!Array.isArray(data.users[userId].infractions))
        data.users[userId].infractions = [];
    // Prevent duplicate infraction for same player and type (can change logic as needed)
    if (
        data.users[userId].infractions.some((i) => i.type === type && !i.paid)
    ) {
        return {
            error: true,
            message:
                "❌ Failed to record the infraction. (Duplicate unpaid infraction for this type)",
        };
    }
    let infractionId;
    do {
        infractionId = Date.now().toString() + Math.floor(Math.random() * 1000);
    } while (data.users[userId].infractions.some((i) => i.id === infractionId));
    const infraction = {
        id: infractionId,
        type,
        fine,
        paid: false,
    };
    data.users[userId].infractions.push(infraction);
    await writeGuildData(guildId, data);
    // إعطاء رتبة الإيقاف إذا وصل عدد المخالفات إلى 4
    try {
        const guild = require("discord.js").Guild
            ? require("discord.js").Guild
            : null;
        if (guild && guild.members) {
            const member = guild.members.cache.get(userId);
            if (member) {
                checkStopRole(guildId, userId, member);
            }
        }
    } catch (e) {
        // تجاهل أي خطأ في إعطاء الرتبة
    }
    return { error: false, infraction };
}

async function payInfraction(guildId, userId, infractionId) {
    const data = await readGuildData(guildId);
    if (!data.users[userId] || !Array.isArray(data.users[userId].infractions))
        return false;
    const inf = data.users[userId].infractions.find(
        (i) => i.id === infractionId,
    );
    if (!inf || inf.paid) return false;
    let remaining = inf.fine;
    if (data.users[userId].cash >= remaining) {
        data.users[userId].cash -= remaining;
    inf.paid = true;
    inf.paid_at = new Date().toISOString();
    await writeGuildData(guildId, data);
    return true;
    } else {
        remaining -= data.users[userId].cash;
        data.users[userId].cash = 0;
        if (data.users[userId].bank >= remaining) {
            data.users[userId].bank -= remaining;
            inf.paid = true;
            inf.paid_at = new Date().toISOString();
            await writeGuildData(guildId, data);
            return true;
        }
    }
    await writeGuildData(guildId, data);
    return false;
}

async function getInfractions(guildId, userId) {
    const data = await readGuildData(guildId);
    if (
        data.users &&
        data.users[userId] &&
        Array.isArray(data.users[userId].infractions)
    ) {
        return data.users[userId].infractions;
    }
    return [];
}

async function setSoldierRole(guildId, roleId) {
    try {
        const data = await readGuildData(guildId);
        data.settings.soldierRoleId = roleId;
        await writeGuildData(guildId, data);
    } catch (err) {
        console.error("خطأ في حفظ رتبة العسكري:", err);
    }
}

async function setStopRole(guildId, roleId) {
    try {
        const data = await readGuildData(guildId);
        data.settings.stopRoleId = roleId;
        await writeGuildData(guildId, data);
    } catch (err) {
        console.error("خطأ في حفظ رتبة الإيقاف:", err);
    }
}

async function getSettings(guildId) {
    const data = await readGuildData(guildId);
    return data.settings;
}

async function checkStopRole(guildId, userId, member) {
    const data = await readGuildData(guildId);
    const infractions = await getInfractions(guildId, userId);
    const limit = (data.settings && typeof data.settings.infractionsLimit === 'number') ? data.settings.infractionsLimit : 3;
    if (infractions.length > limit && data.settings.stopRoleId) {
        member.roles.add(data.settings.stopRoleId).catch(() => {});
    }
}

// Add bank to a user
async function addBankToUser(guildId, userId, amount) {
    const data = await readGuildData(guildId);
    if (!data.users[userId]) data.users[userId] = { cash: 0, bank: 0 };
    data.users[userId].bank += amount;
    await writeGuildData(guildId, data);
}

// Remove bank from a user
async function removeBankFromUser(guildId, userId, amount) {
    const data = await readGuildData(guildId);
    if (!data.users[userId]) data.users[userId] = { cash: 0, bank: 0 };
    data.users[userId].bank = Math.max(0, data.users[userId].bank - amount);
    await writeGuildData(guildId, data);
}

// Add bank to all members of a role
async function addBankToRole(guild, roleId, amount) {
    const members = guild.members.cache.filter((m) =>
        m.roles.cache.has(roleId),
    );
    for (const member of members.values()) {
        await addBankToUser(guild.id, member.id, amount);
    }
}

// Remove bank from all members of a role
async function removeBankFromRole(guild, roleId, amount) {
    const members = guild.members.cache.filter((m) =>
        m.roles.cache.has(roleId),
    );
    for (const member of members.values()) {
        await removeBankFromUser(guild.id, member.id, amount);
    }
}

// Reset bank balances for all users in a guild (server-scoped)
async function resetAllBanks(guildId) {
    const data = await readGuildData(guildId);
    if (!data.users) data.users = {};
    let affected = 0;
    for (const userId of Object.keys(data.users)) {
        if (data.users[userId] && data.users[userId].bank && data.users[userId].bank !== 0) {
            data.users[userId].bank = 0;
            affected++;
        } else {
            // ensure the structure exists and bank is zero
            if (!data.users[userId]) data.users[userId] = { cash: 0, bank: 0 };
            data.users[userId].bank = 0;
        }
    }
    await writeGuildData(guildId, data);
    return affected;
}

// Reset infractions for all users in a guild (server-scoped)
async function resetAllInfractions(guildId) {
    const data = await readGuildData(guildId);
    if (!data.users) data.users = {};
    const affected = [];
    for (const userId of Object.keys(data.users)) {
        if (data.users[userId] && Array.isArray(data.users[userId].infractions) && data.users[userId].infractions.length > 0) {
            data.users[userId].infractions = [];
            affected.push(userId);
        } else {
            if (!data.users[userId]) data.users[userId] = { cash: 0, bank: 0, infractions: [] };
            else data.users[userId].infractions = [];
        }
    }
    await writeGuildData(guildId, data);
    return affected; // array of userIds that had infractions cleared
}

module.exports = {
    getBalances,
    deposit,
    withdraw,
    addInfraction,
    payInfraction,
    getInfractions,
    setSoldierRole,
    setStopRole,
    getSettings,
    checkStopRole,
    addBankToUser,
    addBankToRole,
    removeBankFromUser,
    removeBankFromRole,
    resetAllBanks,
    transferCoins,
    resetAllInfractions,
};

async function transferCoins(fromId, toId, amount, guildId) {
    const data = await readGuildData(guildId);
    if (!data.users[fromId]) data.users[fromId] = { cash: 0, bank: 0 };
    if (!data.users[toId]) data.users[toId] = { cash: 0, bank: 0 };
    if (isNaN(amount) || amount <= 0) {
        return { success: false, error: "❌ المبلغ غير صحيح." };
    }
    if (data.users[fromId].cash < amount) {
        return { success: false, error: "❌ ليس لديك رصيد كافي." };
    }
    data.users[fromId].cash -= amount;
    data.users[toId].cash += amount;
    await writeGuildData(guildId, data);
    return { success: true };
}
