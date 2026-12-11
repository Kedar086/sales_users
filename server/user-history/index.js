'use strict';

const express = require('express');
const routes = express.Router();
const controller = require('./controller');
const middleware = require('../middleware');
const validate = require('./requests');

routes.get(
	'/tds',
	middleware.validateUserToken,
	validate.tdsHistory,
	controller.getUserTdsReport
);
routes.get(
	'/tds/admin',
	middleware.validateAdminToken,
	validate.tdsHistory,
	controller.getUserTdsReport
);
routes.get(
	'/transaction',
	middleware.validateUserToken,
	validate.transactionHistory,
	controller.getUserTransactionHistory
);

module.exports = routes;
