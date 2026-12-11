'use strict';
const { userPlatFormDao } = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');

class PlatformServices {
	static async getGamePlatformsWithNetworkIds(requestObject) {
		let responseObject = Util.responseFormat();

		try {
			console.log("request:Objectg:::",requestObject)
			let platForms = await userPlatFormDao.findAll(requestObject, {
				name: 1,
				network_id: 1,
			});
			responseObject.code = responseCode.SUCCESS;
			responseObject.data = platForms;
		} catch (error) {
			responseObject.code = responseCode.SOME_INTERNAL_ERROR;
			throw error;
		}
		return responseObject;
	}
	static async addGamePlatForm(requestObject) {
		let responseObject = Util.responseFormat();
		try {
			let platForms = await userPlatFormDao.create(requestObject);
			responseObject.code = responseCode.SUCCESS;
			responseObject.data = platForms;
		} catch (error) {
			responseObject.code = responseCode.SOME_INTERNAL_ERROR;
			throw error;
		}
	}
}

module.exports = PlatformServices;
