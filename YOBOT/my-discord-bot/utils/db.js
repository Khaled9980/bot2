require('dotenv').config();
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || null;
if (MONGO_URI) {
  mongoose.connect(MONGO_URI, { autoIndex: false }).then(() => {
    console.log('✅ MongoDB connected');
  }).catch(err => {
    console.error('❌ MongoDB connection error:', err && err.message ? err.message : err);
  });
} else {
  console.warn('⚠️ MONGO_URI not set — MongoDB disabled');
}

const guildSchema = new mongoose.Schema({ _id: String, data: mongoose.Schema.Types.Mixed }, { collection: 'guild_data', timestamps: true });
const coinsSchema = new mongoose.Schema({ _id: String, record: mongoose.Schema.Types.Mixed }, { collection: 'coins', timestamps: true });

const GuildModel = mongoose.models.Guild || mongoose.model('Guild', guildSchema);
const CoinsModel = mongoose.models.Coins || mongoose.model('Coins', coinsSchema);

module.exports = { mongoose, GuildModel, CoinsModel };
