'use strict';
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const Joi = require('@hapi/joi');
module.exports = async (request, response, next) => {
    const schema = Joi.object().keys({
        ip: Joi.string().ip(),
        userId: Joi.number().required(),
        popup: Joi.number(),
        rummyPopup: Joi.number(),
        notificationIconClick: Joi.number(),
        userDocumentStatus: Joi.number(),
        pushId: Joi.string().trim(),
        rummyPushId: Joi.string().trim(),
        pushIdAndroid: Joi.string().trim(),
        pushIdIos: Joi.string().trim(),
        linuxAddedOn: Joi.number(),
        linuxModifiedOn: Joi.number(),
        clientName: Joi.string().trim().default('unknown')
    });
    try {
        request.body = await Joi.validate(request.body, schema);
        next();
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}