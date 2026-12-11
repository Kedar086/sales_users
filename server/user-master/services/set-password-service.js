'use strict';

const { userDao } = require('../dao-manager');
const responseCode = require('../../utils/response-code');

const setPassword = async (requestObject) => {
	let responseObject = {};
	try {
		let isValid = await await userDao.findOne(
			{ userId: requestObject.userId },
			['userId']
		);
		if (isValid != null) {
			await userDao.update(
				{ userId: requestObject.userId },
				{ password: requestObject.newPassword ,hasTempPass:1}
			);
			responseObject.code = responseCode.SUCCESS;
			responseObject.data = {};
		} else {
			responseObject.code = responseCode.PASSWORD_INCORRECT;
			responseObject.data = {};
		}
	} catch (error) {
		throw error;
	}

	return responseObject;
};

module.exports = setPassword;
