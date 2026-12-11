"use strict";
const Util = require("../../utils/utils");
const responseCode = require("../../utils/response-code");
const Joi = require("@hapi/joi");
module.exports = async (request, response, next) => {
  const schema = Joi.object().keys({
    userId: Joi.number().integer().required(),
    rating: Joi.number().integer().required(),
    source: Joi.string().required(),
  });
  try {
    request.body = await Joi.validate(request.body, schema);
    next();
  } catch (error) {
    response.json(Util.errorMessage(error.details[0]));
  }
};
