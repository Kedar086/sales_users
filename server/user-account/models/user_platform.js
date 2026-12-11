const { userConnection } = require('../../utils/mongo-connection'); // required for unit test cases
const mongoose = require('mongoose');
const userPlatFormSchema = new mongoose.Schema(
	{
		name: { type: String, unique: true },
		network_id: { type: Number, unique: true },
	},
	{
		timestamps: true,
	}
);
module.exports = userConnection.model(
	'userPlatform',
	userPlatFormSchema,
	'user_platform'
);
