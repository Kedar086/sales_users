'use strict';

const express = require('express');
const routes = express.Router();
const controller = require('./controllers')
const middleware = require('../middleware');
const requests = require('./requests');

routes.post('/sms-feedback', middleware.validateServerAuthentication,requests.sendSmsFeedback, controller.smsFeedback);

routes.get('/get_question_info', middleware.validateAdminToken,requests.getQuestionInfo, controller.getQuestionInfo)


routes.put('/update_question_info',middleware.validateAdminToken, requests.updateQuestionInfo,controller.updateQuestionInfo)

routes.put('/update_question_status',middleware.validateAdminToken,requests.updateQuestionStatus,controller.updateQuestionStatus)


routes.get('/get_preview',middleware.validateAdminToken,requests.getPreviewRequest,controller.getPreview)


routes.get('/all-questions',middleware.validateAdminToken,controller.getAllQuestions);

routes.get('/get-question-list',middleware.validateAdminToken,controller.getQuestionList);

routes.post('/add-question',middleware.validateAdminToken,requests.createQuestion,controller.createQuestion);


routes.post('/add-feedback-report',middleware.validateAdminToken,requests.createFeedbackReport,controller.createFeedbackReport);




module.exports = routes;


