'use strict'

const smsFeedBackService = require('./sms-feedback-service')

const {getPreviewService,getQuestionInfoService,updateQuestionInfoService,updateQuestionStatusService,getAllQuestionsService,getQuestionList,createQuestion,createFeedbackReport} = require('./feedback-all-services')



module.exports = {
    smsFeedBackService,
    getQuestionInfoService,
    updateQuestionInfoService,
    updateQuestionStatusService,
    createQuestion,
    getAllQuestionsService,
    getQuestionList,
    getPreviewService,

    getQuestionList,
    createFeedbackReport
   
}