'use strict';


const sendSmsFeedback = require('./send-sms-feedback')
const { getQuestionInfo, updateQuestionInfo, updateQuestionStatus,createQuestion ,getPreviewRequest,createFeedbackReport} = require('./feedback-all-request')



module.exports = {
    sendSmsFeedback,
    getQuestionInfo,
    updateQuestionInfo,
    updateQuestionStatus,
    getPreviewRequest,
    createQuestion,
    createFeedbackReport
}