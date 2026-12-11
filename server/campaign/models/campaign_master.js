'use strict';
const {userConnection} = require("../../utils/mongo-connection");
const mongoose = require("mongoose");

const campaignMasterSchema = new mongoose.Schema({
    name: {type: String, unique: true, trim: true},
    devName: {type: String, unique: true, trim: true},
    partnerId: {type: 'ObjectId', ref: 'partnerMaster', required: true, unique: false},
    channelId: {type: 'ObjectId', ref: 'channelMaster', required: true, unique: false},
    pixelCodeOnReg: String,
    pixelCodeOnThank: String,
    pixelCodeOnDeposit: String,
    signupCode: {type: String},
    status: {type: String, enum: ['ACTIVE', 'INACTIVE']},
    createdBy: {type: Number, default: 0},
    updatedBy: {type: Number, default: 0},
}, {
    timestamps: true //By default, the name of two fields are createdAt and updatedAt
});

module.exports = userConnection.model('campaignMaster', campaignMasterSchema, "campaign_master");
