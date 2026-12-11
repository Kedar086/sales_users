'use strict';
const tokenizer = require('../../redis/token-manager');
const responseMessage = require('../../utils/response-message');
const responseCode = require('../../utils/response-code');
const constant = require("../../utils/constants")
const config = require('../../../bin/config');
const utils = require('../../utils/utils');
const logger = require('../../utils/logger').logger;

async function validateXamrinClient(request, response, next) {
    let responseObject = utils.responseFormat();
    try {

        if (request.body.clientName =='monopoker-cash' || request.body.clientName == 'monopoker-cash-phone'){

            let userSegment = await utils.get(constant.USER_SEGEMENT_API,{userId: request.body.userId});
            userSegment = userSegment.data.userSegments;
            const contains = constant.XAMRIN_EXCLUDE_USER_SEGMENT.some(ele =>{
                return userSegment.includes(ele);
            });

            if (!contains){
                responseObject = utils.response(responseCode.XAMRIN_APP_NOT_SUPPORTED);
                return response.json(responseObject);
            }
        }
    } catch (err) {
        responseObject= utils.response(responseCode.SOME_INTERNAL_ERROR);
        logger.error({
            err: error,
            methodName: 'validateXamrinClient',
            fileName: path.basename(__filename)
        });
    }
    responseObject = utils.response(responseCode.SUCCESS);
    return response.json(responseObject);
}

module.exports = validateXamrinClient;


