'use strict';

const express = require('express');
const routes = express.Router();
const controller = require('./controllers');

const middleware = require('../middleware');


routes.get(
	'/userProfile',
	middleware.validateServerAuthentication,
	controller.getUserProfile
);

module.exports = routes;
