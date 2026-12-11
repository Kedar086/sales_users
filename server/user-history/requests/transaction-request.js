"use strict";
const Joi = require("@hapi/joi");
const responseCode = require("../../utils/response-code");
const Util = require("../../utils/utils");

module.exports = async (request, response, next) => {
  try {
    const schema = Joi.object().keys({
      userId: Joi.number(),
      type: Joi.string().valid("deposit", 'gst', "withdraw", "all"),
      dateRange: Joi.string(),
      page: Joi.number(),
    });
    request.query = await Joi.validate(request.query,schema);
    next();
  } catch (error) {
    response.json(
      Util.response(
        responseCode.INVALID_REQUEST_PARAMS,
        error,
        error.message || error.details[0].message
      )
    );
  }
};
