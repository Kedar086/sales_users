'use strict';
const { userConnection } = require('../../utils/mongo-connection');
const mongoose = require('mongoose');

const userLoginHistorySchema = new mongoose.Schema(
	{
		uid: Number,
		un: String,
		login: Date,
		logout: Date,
		nid: Number,
		ts: Number, // timeSpent
		ip: String,
		addr: {}, // user address -> city,state,country
		ua: {}, // user agent
		sts: { type: Boolean, default: true }, //status
		cn: String,
		dId: String, // device Id
		dN: String, // device Name
		ov: String, // os Version
		av: String, // app Version
	},
	{
		timestamps: false,
	}
);

module.exports = userConnection.model(
	'userLoginHistory',
	userLoginHistorySchema,
	'user_login_history'
);
