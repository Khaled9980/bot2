const bank = require("./bank");
const infractions = require("./infractions");
const { readGuildData } = require("../utils/jsonHandler");
const afk = require('./afk'); // صحح المسار إذا كان داخل مجلد commands
const autoReply = require("./autoReply.js"); // ملف autoReply.js


module.exports = async function (message, client) {
    // ...existing code...
    if (message.author.bot || !message.guild) return;

    try {
        await autoReply.executeEvent(message);
    } catch (err) {
        console.error("Error in autoReply:", err);
    }

    // تعريف محتوى الرسالة
    const content = message.content.trim();
    const args = content.split(/ +/).slice(1);
    // حفظ المشغل الأصلي للأمر (مع أو بدون '!') حتى تتمكن الأوامر من عرضه إذا احتاجت
    const trigger = content.split(/ +/)[0];
    const rawTrigger = trigger.replace(/^!/, '');
    message.usedCommand = trigger;

    // خريطة بسيطة تربط مشغِّلات الأوامر إلى معرف أمثل للأمر
    const commandMap = {
            "!تكلم": "تكلم",
            "تكلم": "تكلم",
            "!تايم": "تايم",
            "تايم": "تايم",
            "!فك_حظر": "فك_حظر",
            "!رصيد": "رصيد",
            "!ايداع": "ايداع",
            "!سحب": "سحب",
            "!تحويل": "تحويل",
            "!مخالفة": "مخالفة",
            "!مخالفاتي": "مخالفاتي",
            "!تسديد": "تسديد",
            "!تصفير-مخالفات": "تصفير-مخالفات",
            "!اضافة": "اضافة",
            "!ازالة": "ازالة",
            "!تصفير": "تصفير",
            "!سيرفرات": "سيرفرات",
            "!رابط-سيرفر": "رابط-سيرفر",
            "!coin": "coin",
            "!addcoins": "addcoins",
            "!ping": "ping",
            "!profile": "profile",
            "!مسح": "مسح",
            "!قفل": "قفل",
            "!فتح": "فتح",
            "!حظر": "حظر",
            "رول": "رول",
            "!رول": "رول",
            "!c": "c",
            "!avatar": "avatar",
            "!pc": "pc",
            "!help": "help"
        };

    // نسمح الآن باستخدام alias من الموقع بدون الحاجة لكتابة '!' —
    // إذا كانت الكلمة الأولى من الرسالة تساوي alias مسجّل للسيرفر.
    const startsWithPrefix = content.startsWith('!');

    // Load guild aliases as-stored. We do NOT normalize keys here: if the server saved
    // an alias like '#قفل', that exact token must be used to trigger the alias.
    let preloadedGuildData = null;
    try {
        preloadedGuildData = await readGuildData(message.guild.id);
    } catch (e) {
        // ignore read errors
    }

    // Decision: allow command if message starts with '!' OR if the first token exactly matches
    // an alias key stored for the guild. This ensures stored '#قفل' only matches '#قفل'.
    if (!startsWithPrefix) {
        if (!preloadedGuildData || !preloadedGuildData.commandAliases || typeof preloadedGuildData.commandAliases !== 'object') return;
        // require exact match against stored alias key (trigger may include leading chars like '#')
        if (!preloadedGuildData.commandAliases.hasOwnProperty(trigger)) return;
    }
     
    
    
     
    if (afk?.onMessageCreate) {
    await afk.onMessageCreate(message);
}

    // تايم أوت فقط للأوامر التي تبدأ بـ !
    if (content.startsWith("!")) {
        if (!global.commandTimeouts) global.commandTimeouts = {};
        const guildId = message.guild.id;
        const cmdKey = guildId + ":" + content.split(" ")[0];
        if (!global.commandTimeouts[cmdKey]) global.commandTimeouts[cmdKey] = 0;
        if (Date.now() < global.commandTimeouts[cmdKey]) {
            return;
        }
        global.commandTimeouts[cmdKey] = Date.now() + 2000;
    }

    // تحقق من الأوامر المعطلة في قاعدة بيانات السيرفر
    let canonical = null;
    try {
        // استخدم المتغيرات المعرفة أعلاه
        canonical = commandMap[trigger] || commandMap[rawTrigger] || rawTrigger;
        const guildData = await readGuildData(message.guild.id);
        if (guildData) {
            // resolve aliases stored in guild data (keys stored without '!')
            if (guildData.commandAliases && typeof guildData.commandAliases === 'object') {
                const aliasMap = guildData.commandAliases;
                // support aliases saved with or without leading '!'
                if (aliasMap[rawTrigger]) canonical = aliasMap[rawTrigger];
                else if (aliasMap['!' + rawTrigger]) canonical = aliasMap['!' + rawTrigger];
            }

            // disabled commands
            if (Array.isArray(guildData.disabledCommands) && guildData.disabledCommands.includes(canonical)) return;

            // role restrictions: if command has restricted roles, check member roles
            if (guildData.commandRoleRestrictions && guildData.commandRoleRestrictions[canonical]) {
                const restrictedRoleIds = guildData.commandRoleRestrictions[canonical] || [];
                try {
                    const member = await message.guild.members.fetch(message.author.id);
                    const hasRestricted = member.roles.cache.some(r => restrictedRoleIds.includes(r.id));
                    if (hasRestricted) return; // user has a restricted role -> can't use
                } catch (e) {
                    // fail-open if fetch fails
                }
            }
        }
    } catch (e) {
        // إذا فشل الوصول للـ DB لا نمنع تنفيذ الأوامر (fail-open)
        console.error('Failed checking disabled commands:', e && e.message ? e.message : e);
    }

    // === أوامر البوت ===
    try {

        const executors = {
            'تكلم': async () => await require('./تكلم').execute(message, args),
            'نداء': async () => await require('./نداء').executePrefix(message, args),
            'تايم': async () => await require('./تايم').execute(message, args),
            'فك_حظر': async () => await require('./فك_حظر').execute(message, args),
            'رصيد': async () => await bank.balance.execute(message),
            'ايداع': async () => await bank.deposit.execute(message, args),
            'سحب': async () => await bank.withdraw.execute(message, args),
            'تحويل': async () => await bank.تحويل.execute(message),
            'مخالفة': async () => await infractions.infraction.execute(message),
            'مخالفاتي': async () => await infractions.myInfractions.execute(message),
            'تسديد': async () => await infractions.payDropdown.execute(message),
            'تصفير-مخالفات': async () => await infractions.تصفيرمخالفات.execute(message, args),
            'اضافة': async () => await bank.اضافة.execute(message, args),
            'ازالة': async () => await bank.ازالة.execute(message, args),
            'تصفير': async () => await bank.تصفير.execute(message, args),
            'سيرفرات': async () => await require('./admin/!سيرفرات').execute(message, client),
            'رابط-سيرفر': async () => await require('./admin/!رابط-سيرفر').execute(message, client),
            'vip': async () => await require('./admin/vip').execute(message, args),
            'coin': async () => await require('./!coin').executePrefix(message),
            'addcoins': async () => await require('./!addcoins').execute(message, args),
            'ping': async () => await require('./!ping').execute(message),
            'profile': async () => await require('./profile').executePrefix(message),
            'مسح': async () => await require('./مسح').execute(message, args),
            'قفل': async () => await require('./قفل').execute(message),
            'فتح': async () => await require('./فتح').execute(message),
            'حظر': async () => await require('./حظر').execute(message, args),
            'رول': async () => await require('./رول').execute(message, args),
            'c': async () => await require('./!c').execute(message, args),
            'avatar': async () => await require('./avatar').execute(message),
            'pc': async () => await require('./!pc').execute(message),
             'afk': async () => await require('./afk').execute(message, args),
            'help': async () => await require('./help').executePrefix(message),
        };

        if (executors[canonical]) {
            await executors[canonical]();
        }
    } catch (err) {
        console.error("Error executing command:", err);
    }
};
