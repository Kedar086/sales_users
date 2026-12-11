'use strict';

const express = require('express');
const routes = express.Router();
const controller = require('./controllers');

const middleware = require('../middleware');


routes.get(
	'/getComplaince',
	middleware.validateServerAuthentication,
	controller.getComplaince
);

routes.post(
	'/updateComplainceName',
	middleware.validateServerAuthentication,
	controller.updateComplainceName
);

module.exports = routes;
