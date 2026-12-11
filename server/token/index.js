'use strict';
/**
 * Created by lalit on 30/4/19.
 */

const express=require('express');
const routes=express.Router();
const middleware=require('../middleware/index');
const controller=require('./controllers');

routes.get('/validate',controller.validateUserToken);
routes.post('/create',middleware.validateServerAuthentication,controller.createUserToken);
routes.post('/validateUser', middleware.validateUserToken, controller.validateXamrinClient)

module.exports= routes;