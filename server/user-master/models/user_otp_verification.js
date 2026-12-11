'use strict';
const {
    userConnection
} = require("../../utils/mongo-connection");
const mongoose = require("mongoose");

const userOtpVerificationSchema = new mongoose.Schema({
    userId: Number,
    transactionToken: String,
    source: String,
    verified: Boolean,
    module: {type: String, enum: ['RESPONSIBLE_GAMING', 'DELETE_ACCOUNT']},
    attempt: Number,
    lastFailedAttempt: Date,
    lastOtpSentOn: Date
}, {
    timestamps: true
});

module.exports = userConnection.model('userOtpVerification', userOtpVerificationSchema, "user_otp_verification");