'use strict';
const tokenizer = require('../redis/token-manager');
const responseMessage = require('../utils/response-message');
const responseCode = require('../utils/response-code');
const config = require('../../bin/config');
const { logger } = require('../utils/logger');

async function validateUserToken(request, response, next) {
	try {
		let reqParams = request.method === 'GET' ? request.query : request.body;
		let token = reqParams.token || request.headers['token'] || null;
		// logger.info({ reqParams }, '-> validateUserToken reqParams');
		// logger.info({ token }, '-> validateUserToken token');

		if (token === null) {
			return response.status(401).json({
				code: responseCode.AUTHENTICATION_FAILED,
				message: responseMessage[responseCode.AUTHENTICATION_FAILED],
				data: {},
			});
		}

		let resp = await tokenizer.authenticateToken(token);
		if (resp.token) {
			reqParams.userId = resp.userId;
			request.tokenData = resp;
			return next();
		}
		throw new Error(401);
	} catch (err) {
		response.status(401).json({
			code: responseCode.AUTHENTICATION_FAILED,
			message: responseMessage[responseCode.AUTHENTICATION_FAILED],
			data: {},
		});
	}
}

module.exports = validateUserToken;
