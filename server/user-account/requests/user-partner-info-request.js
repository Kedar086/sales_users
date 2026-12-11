'use strict';
const util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');

const addPartner = async (request, response, next) => {
  const schema = Joi.object().keys({
    userId: Joi.number().integer().required(),
    adminId: Joi.number().integer().required(),
    adminName: Joi.string().trim().required(),
    name: Joi.string().trim().required(),
    percent: Joi.number().integer().required().max(100),
    percentFee: Joi.number().integer().required().max(100),
    selectedModules: Joi.array().items(Joi.number().integer().required()),
  });
  try {
    request.body = await Joi.validate(request.body, schema);
    next();
  } catch (error) {
    response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
  }
};

const updatePartner = async (request, response, next) => {
  const schema = Joi.object().keys({
    partnerId: Joi.number().integer().required(),
    userId: Joi.number().integer().required(),
    adminId: Joi.number().integer().required(),
    adminName: Joi.string().trim().required(),
    name: Joi.string().trim().required(),
    percent: Joi.number().integer().required().max(100),
    percentFee: Joi.number().integer().required().max(100),
    selectedModules: Joi.array().items(Joi.number().integer().required())
  });
  try {
    request.body = await Joi.validate(request.body, schema);
    next();
  } catch (error) {
    response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
  }
};

const approvePartner = async (request, response, next) => {
  const schema = Joi.object().keys({
    userId: Joi.number().integer().required(),
    adminId: Joi.number().integer().required(),
    adminName: Joi.string().trim().required()
  });
  try {
    request.body = await Joi.validate(request.body, schema);
    next();
  } catch (error) {
    response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
  }
};

const editPartner = async (request, response, next) => {
  const schema = Joi.object().keys({
    customId: Joi.string().trim().required(),
    adminId: Joi.number().integer().required(),
    adminName: Joi.string().trim().required(),
  });
  try {
    request.body = await Joi.validate(request.query, schema);
    next();
  } catch (error) {
    response.json(util.response(responseCode.INVALID_REQUEST_PARAMS, error, error.message || error.details[0].message));
  }
};

module.exports = {addPartner,
  updatePartner,
  approvePartner,
  editPartner};
