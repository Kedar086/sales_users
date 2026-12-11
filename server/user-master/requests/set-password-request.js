'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

module.exports = async (request, response, next) => {
	try {
		const Schema = Joi.object().keys({
			userId: Joi.number().required(),
			newPassword: Joi.string().trim().required(),
			confirmPassword: Joi.string()
				.trim()
				.required()
				.valid(Joi.ref('newPassword'))
				.error(new Error('New and Confirm Passwords do not match')),
			clientName: Joi.string().trim().default('unknown'),
		});
		request.body = await Joi.validate(request.body, Schema);
		next();
	} catch (error) {
		response.json(
			Util.response(
				responseCode.INVALID_REQUEST_PARAMS,
				error,
				error.message
			)
		);
	}
};
