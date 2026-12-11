'use strict';
const {userConnection} = require("../../utils/mongo-connection");
const mongoose = require("mongoose");

const userAutoLoginHistorySchema = new mongoose.Schema({
    uid: Number,
    ip: String,
    lat: String,
    long: String,
    clientName: String,
    addr: Object
}, {
    timestamps: true
});

userAutoLoginHistorySchema.index({
    uid: 1
})

module.exports = userConnection.model('userAutoLoginHistory', userAutoLoginHistorySchema, "user_auto_login_history");
