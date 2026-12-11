'use strict';
const {pokerConnection} = require("../../utils/mongo-connection");
const mongoose = require("mongoose");

const userSession = new mongoose.Schema({
    id: Number,     // only when there is no userId
    owamt: Number,
}, {
    timestamps: true
});

module.exports = pokerConnection.model('userSession', userSession, "user_session");
