'use strict';
const services = require('../services');
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const constants = require('../../utils/constants');
const logger = require('../../utils/logger').logger;

const setPassword = async (req, res) => {
	let responseObject = Util.response(responseCode.PASSWORD_INCORRECT);
	try {
		let response = await services.setPasswordServices(req.body);
		responseObject = Util.response(response.code, response.data);
		if(response.code === 200){
			await Util.sendEventSms({
				userId:req.body.userId,
				type:constants.MESSAGE_VARIANTS.sms_types.updatePassword
			})
			responseObject.message = responseMessage[responseCode.NEW_PASSWORD_CREATED]
		}
	} catch (error) {
		console.log("Error::",error.message)
		logger.error({
			"msg":error.message,
			"method":"setPassword",
			"err":error
		})
		responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, error);
	}
	res.json(responseObject);
};

module.exports = setPassword;
/**********************/
if (require.main === module) {
	(function () {
		const req = {
				body: {
					userId: '123',
					newPassword: '155555553',
					confirmPassword: '1555553',
				},
			},
			res = {
				json: function (result) {
					console.log(JSON.stringify(result, null, 2));
				},
			};
		setPassword(req, res);
	})();
}
