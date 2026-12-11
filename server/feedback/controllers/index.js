'use strict';

const smsFeedback = require('./sms-feedback-controller');

const { updateQuestionInfo, updateQuestionStatus, getQuestionInfo,getAllQuestions,getQuestionList,createQuestion,getPreview,createFeedbackReport } = require('./feedback-controller')




module.exports = {
    smsFeedback,
    getQuestionInfo,
    updateQuestionInfo,
    smsFeedback,
    getQuestionInfo,
    updateQuestionStatus,
    createQuestion,
    getAllQuestions,
    getQuestionList,
    getPreview,
    getQuestionList,
    createFeedbackReport
}

