const mongoose = require('mongoose');

const SessionSchema = new mongoose.Schema({
    // The 'expires' field allows for a TTL index to automatically clean up old sessions
    expires: {
        type: Date,
        required: true,
        default: () => new Date(Date.now() + 7*24*60*60*1000) // Default 7-day expiry
    }
}, { timestamps: true });

// Automatically delete documents after the 'expires' time
SessionSchema.index({ expires: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('Session', SessionSchema);