'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

const getBlockedChatUsersList = async (request, response, next) => {
    const schema = Joi.object().keys({});
    try {
        request.body = await Joi.validate(request.body, schema);
        next();
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
};

const blockUnblockUserChat = async (request, response, next) => {
    const schema = Joi.object().keys({
        userId: Joi.number().integer().required(),
        status: Joi.string().trim().valid('block', 'unblock').required(),
        game: Joi.string().trim().valid('poker').required(),
        dateTill: Joi.date(),
        adminId: Joi.number().integer(),
        adminName: Joi.string()
    });
    try {
        await Joi.validate(request.body, schema);
        next();
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
};


module.exports = {
    getBlockedChatUsersList,
    blockUnblockUserChat,
};