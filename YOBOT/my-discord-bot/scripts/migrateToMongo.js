require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { mongoose, GuildModel: Guild, CoinsModel: Coins } = require('../utils/db');

if (!process.env.MONGO_URI) {
  console.error('MONGO_URI not set in environment');
  process.exit(1);
}

(async function migrate(){
  const dataDir = path.join(__dirname, '..', 'data');
  const files = fs.readdirSync(dataDir).filter(f => f.endsWith('.json'));
  for (const file of files) {
    const full = path.join(dataDir, file);
    if (file === 'coins.json') {
      try {
        const content = JSON.parse(fs.readFileSync(full));
        const keys = Object.keys(content);
        for (const k of keys) {
          await Coins.findByIdAndUpdate(k, { record: content[k] }, { upsert: true });
          console.log(`Migrated coins for ${k}`);
        }
      } catch (e) {
        console.error('Failed to migrate coins.json', e.message);
      }
    } else {
      const guildId = path.basename(file, '.json');
        try {
          const content = JSON.parse(fs.readFileSync(full));
          await Guild.findByIdAndUpdate(guildId, { data: content }, { upsert: true });
          console.log(`Migrated guild ${guildId}`);
        } catch (e) {
          console.error(`Failed to migrate ${file}:`, e.message);
        }
    }
  }
  console.log('Migration complete');
  process.exit(0);
})();
