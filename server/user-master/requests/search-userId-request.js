'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Validator =require('../../utils/validator');
const constant = require('../../utils/constants');
const Joi = require('@hapi/joi');

const verifySearchVal = (bodyObj)=>{
    let searchType = bodyObj.searchType;
    let searchValue = bodyObj.searchValue;
    var panCardRegEx = /^[a-zA-Z0-9]*$/;
    switch(searchType) {
        case constant.EMAIL_PARAM_TEXT:
            if(!Validator.isValidEmail(searchValue))    {
                throw new Error("Email id is not valid.");
            }
        break;
        case constant.MOBILE_P_PARAM_TEXT:
        case constant.MOBILE_A_PARAM_TEXT:
             if(!Validator.isValidMobile(searchValue))    {
                throw new Error("Not a valid mobile number.");
            }
        break;
        case constant.PAM_PARAM_TEXT:
            if(!panCardRegEx.test(searchValue)){
                throw new Error("Not a valid PAN card.");
            }
        break;
        case constant.USERID_PARAM_TEXT:
            if(isNaN(searchValue)){
                throw new Error("Not a valid user id.");
            }
        break;
    }
}

module.exports = async (request, response, next) => {
    try {
        const Schema = Joi.object().keys({
            searchType: Joi.string().valid('email','userName','mobilePrimary','mobileAlternative','pan',"userId").required(),
            searchValue:Joi.any().required(),
            adminId:Joi.number(),
            adminName:Joi.string()
        });
        request.body = await Joi.validate(request.body, Schema);
        verifySearchVal(request.body)
        next();
    } catch (error) {
        response.json(Util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
    }
}