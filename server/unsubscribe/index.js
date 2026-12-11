'use strict';
/**
 * Created by lalit on 6/5/19.
 */

const express=require('express');
const routes=express.Router();
const controller= require('./controllers');
const validate= require('./requests');
const middleware = require('../middleware');

routes.post('/updateEmailPreference',middleware.validateUserToken,validate.emailPreference , controller.emailPreferenceSave);
routes.post('/emailSmsUnsubscribe',middleware.validateUserToken,validate.emailSmsUnsubscribe ,controller.emailSmsUnsubscribe);

module.exports= routes;