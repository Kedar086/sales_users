'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

const getBlockRedeemUsersList = async (request, response, next) => {
    const schema = Joi.object().keys({});
    try {
        request.body = await Joi.validate(request.body, schema);
        next();
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
};

const blockUnblockUserRedeem = async (request, response, next) => {
    const schema = Joi.object().keys({
        userId: Joi.number().integer().required(),
        status: Joi.string().trim().valid('block', 'unblock').required(),
        reason: Joi.string().trim().required(),
        remarks: Joi.string().trim().required(),
        adminId: Joi.number().integer().required(),
        adminName: Joi.string()
    });
    try {
        request.body = await Joi.validate(request.body, schema);
        next();
    } catch (error) {
        response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
};


module.exports = {
    getBlockRedeemUsersList,
    blockUnblockUserRedeem,
};