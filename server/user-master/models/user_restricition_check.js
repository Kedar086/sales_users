'use strict';
const {
    userConnection
} = require("../../utils/mongo-connection");
const mongoose = require("mongoose");

const userRestrictionCheckSchema = new mongoose.Schema({
    userId: Number,
    user: String,
    action: {
        type: String
    //    enum: ['LOGIN', 'FORGET_DETECT_USER', 'FORGET_VERIFY', 'FORGET_SUMBIT', 'REGISTER_VERIFY']
    },
    ip: String,
    userAgent: String, 
    deviceId: String,
    clientName: String, 
    attempt: Number,
    totalAttempt: Number,
    blockTime: Date
}, {
    timestamps: true
});

module.exports = userConnection.model('userRestrictionCheck', userRestrictionCheckSchema, "user_restriction_check");