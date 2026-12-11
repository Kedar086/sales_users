'use strict';
const {userConnection} = require("../../utils/mongo-connection");
const mongoose = require("mongoose");

const deviceUserMappingSchema = new mongoose.Schema({
    userId: Number,
    deviceId: String
}, {
    timestamps: true
});
deviceUserMappingSchema.index({ userId: 1, deviceId: 1 }, { unique: true });

module.exports = userConnection.model('deviceUserMapping', deviceUserMappingSchema, "device_user_mapping");
