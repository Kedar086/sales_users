'use strict';
/**
 * Created by lalit on 30/4/19.
 */

const express = require('express');
const routes = express.Router();
const controller = require('./controllers');
const validate = require('./requests');
const middleware = require('../middleware');

routes.get('/reload-freeroll', validate.validateReloadFreerollRequest,middleware.getClientIpFromHeader, middleware.validateUserCommonToken, controller.claimFreeroll);
module.exports = routes;