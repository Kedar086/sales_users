'use strict';
const {userConnection} = require("../../utils/mongo-connection");
const mongoose = require("mongoose");

const ipMasterSchema = new mongoose.Schema({
    ip: { type: String, index: true },
    clientName: String,
    deviceVersion: String,
    loginStatus: {type: String, enum: ['BLOCKED', 'UNBLOCKED']},
    purchaseStatus: {type: String, enum: ['BLOCKED', 'UNBLOCKED']},
    redeemStatus: {type: String, enum: ['BLOCKED', 'UNBLOCKED']},
    gamePlayStatus: {type: String, enum: ['BLOCKED', 'UNBLOCKED']},
    updatedBy: Number,
    remarks: String,
}, {
    timestamps: true
});

module.exports = userConnection.model('ipMaster', ipMasterSchema, "ip_master");
