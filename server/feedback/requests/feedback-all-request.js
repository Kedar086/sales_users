'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');
const { join } = require('path');


//======================= Request: GET Quesiton Info Request =================================
const getQuestionInfo= async (request, response, next) => {
    const schema = Joi.object().keys({
        id: Joi.number().required(),
        adminId: Joi.number().optional(),
        adminName:Joi.string().trim().optional(),
    });
    try {
        request.body = await Joi.validate(request.query, schema);
        next()
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}

//======================= Request: UPDATE Quesiton Info Request =================================
const updateQuestionInfo = async (request, response, next) => {
    const schema = Joi.object().keys({
        id: Joi.number().integer().required(),
        question:Joi.string().trim(),
        answer:Joi.string().trim(),
        status:Joi.string().trim().valid('active','inactive'),
        answerType:Joi.string().trim().valid('checkbox','radio','text'),
        sequence:Joi.number().integer(),
        answerMandatory:Joi.string().trim().valid('yes','no'),
        adminId: Joi.number().optional(),
        adminName:Joi.string().trim().optional(),
    });
    try {
        request.body = await Joi.validate(request.query, schema);
        next()
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}

//======================= Request: UPDATE Quesiton Info Request =================================
const updateQuestionStatus = async (request, response, next) => {
    const schema = Joi.object().keys({
        id: Joi.number().integer().required(),
        status:Joi.string().trim().valid('active','inactive').required(),
        adminId: Joi.number().optional(),
        adminName:Joi.string().trim().optional(),
      
        
       
    });
    try {
      await Joi.validate(request.query, schema);
        next()
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}

//----------------------Request:Insert Questions-------------------//
const createQuestion=async (request, response, next) => {
    const schema = Joi.object().keys({
        id: Joi.number().integer(),
        question:Joi.string().trim().required(),
        answer:Joi.array().required(),
        status:Joi.string().trim().valid('active','inactive'),
        parentId:Joi.number().integer(),
        ratingSlab:Joi.string(),
        answerType:Joi.string().trim().required().valid('checkbox','radio','text'),
        sequence:Joi.number().integer(),
        answerMandatory:Joi.string().trim().valid('yes','no'),
        adminId: Joi.number().optional(),
        adminName:Joi.string().trim().optional(),
    });
    try {
        request.body = await Joi.validate(request.body, schema);
        next()
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}


//======================= Request: GET Quesiton Info Request =================================
const getPreviewRequest= async (request, response, next) => {
    const schema = Joi.object().keys({
        // when('answerType', { is: 'radio',then:Joi.required() }).when('answerType', { is: 'checkbox',then:Joi.required() })
        id: Joi.number().integer(),
        question:Joi.string().trim().required(),
        answerType:Joi.string().trim().valid('checkbox','radio','text').required(),
        answer:Joi.string().allow('').optional(),
        status:Joi.string().trim().valid('active','inactive'),
        parentId:Joi.number().integer(),
        sequence:Joi.number().integer().optional(),
        ratingSlab:Joi.string().trim().when('parentId',{is:Joi.exist(), then:Joi.required()}),
        answerMandatory:Joi.string().trim().valid('yes','no'),
        adminId: Joi.number().optional(),
        adminName:Joi.string().trim().optional(),
        
    });
    try {
         await Joi.validate(request.query, schema);
        next()
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}


//----------------------------Request:Create Feedback Report api--------------------------//
const createFeedbackReport=async (request, response, next) => {
    const schema = Joi.object().keys({
        toDate: Joi.string().required(),
        fromDate: Joi.string().required(),
        agentName:Joi.string().trim(),
        user:Joi.string().trim(),
        adminId: Joi.number().optional(),
        adminName:Joi.string().trim().optional(),
    }).unknown(true);
    try {
        request.body = await Joi.validate(request.body, schema);
        next()
    } catch (error) {
        response.json(Util.errorMessage(error.details[0]));
    }
}






// All Modules exports here
module.exports={getQuestionInfo,updateQuestionInfo,updateQuestionStatus,createQuestion,getPreviewRequest,createFeedbackReport}
