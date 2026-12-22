const mongoose = require('mongoose');

// A separate collection avoids the legacy one-second TTL index.
const schema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'user', required: true },
  token: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, expires: 0 }
});
module.exports = mongoose.model('EmailVerification', schema);
