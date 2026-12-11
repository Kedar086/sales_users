'use strict';
const {
    userConnection
} = require("../../utils/mongo-connection");
const mongoose = require("mongoose");

const userRestrictionLimitSchema = new mongoose.Schema({
    user: String,
    action: {
        type: String
    //    enum: ['LOGIN', 'FORGET_DETECT_USER', 'FORGET_VERIFY', 'FORGET_SUMBIT', 'REGISTER_VERIFY']
    },
    ip: String,
    userAgent: String, 
    deviceId: String,
    clientName: String, 
}, {
    timestamps: true
});

module.exports = userConnection.model('userRestrictionLimitHistory', userRestrictionLimitSchema, "user_restriction_limit_history");