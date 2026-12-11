const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');
const service = require('../services');
const { getQuestionInfoService, updateQuestionInfoService, updateQuestionStatusService, getPreviewService } = require('../services');




//======================= GET Question Info API =================================
// 1. By using this API we can find information about question
// 2. Here you have to pass Question Id in the params

const getQuestionInfo = async (req, res) => {
    let responseObject = Util.responseFormat();
    try {
        const result = await getQuestionInfoService(req.query)
        responseObject = Util.response(result.code, result.data)
    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'getQuestionInfo',
            fileName: path.basename(__filename)
        });
    }
    logger.info(responseObject)
    return res.json(responseObject);
}




//======================= UPDATE Question Info API =================================
// 1. By using this API we can Update information of the question
// 2. Here you have to pass Question Id in the params and data
const updateQuestionInfo = async (req, res) => {
    let responseObject = Util.responseFormat();
    try {

        const { id, ...data } = req.query;
        let result = await updateQuestionInfoService(id, data);
        responseObject = Util.response(result.code, result.data)

    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'updateQuestionInfo',
            fileName: path.basename(__filename)
        });
    }
    logger.info(responseObject)
    return res.json(responseObject);

}



//======================= UPDATE Question STATUS API =================================
// 1. By using this API we can Update status of the question
// 2. Here you have to pass Question Id in the params and status
const updateQuestionStatus = async (req, res) => {
    let responseObject = Util.responseFormat();
    try {

        const { id, status } = req.query;

        const data = { status: status }
        let result = await updateQuestionStatusService(id, data);
        responseObject = Util.response(result.code, result.data)

    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'updateQuestionStatus',
            fileName: path.basename(__filename)
        });
    }
    logger.info(responseObject)
    return res.json(responseObject);

}



//======================= GET All Questions API =================================
// 1. By using this API we can get all  the questions.

const getAllQuestions = async (req, res) => {
    let responseObj = Util.responseFormat();
    try {
        const response = await service.getAllQuestionsService();


        responseObj = Util.response(response.code, response.data);
    } catch (error) {
        responseObj = Util.response(responseCode.SOME_INTERNAL_ERROR, null);
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'getAllQuestions',
            fileName: path.basename(__filename)
        });
    }
    res.json(responseObj);
};



//-------------------------GET Question List Api---------------------//
// 1. By using this API we can get all  the questions in the list format i.e. in questions along with thier subquestions.

const getQuestionList = async (req, res) => {
    let responseObj = Util.responseFormat();
    try {
        let callFrom="admin";
        const response = await service.getQuestionList(callFrom);
        let columns = [
            { header: "Que.Id", key: "id", type: 'sno', isVisible: true },
            { header: "Question", key: "question", type: 'string', isVisible: true },
            { header: "Status", key: "status", type: 'string', isVisible: true },
            { header: "Author", key: "author", type: 'string', isVisible: true },
            {
                header: "Action", type: 'action', isVisible: true,
                data: [
                    { name: 'Inactive', dialog: 'popup', url: 'user/crm_feedback_question?action=inactive' },
                    { name: 'Edit/Active', dialog: 'popup', url: 'user/crm_feedback_question?action=active' }
                ]
            }

        ];
        response.data.columns = columns;

        responseObj = Util.response(response.code, response.data);

    } catch (error) {
        responseObj = Util.response(responseCode.SOME_INTERNAL_ERROR, null);
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'getQuestionList',
            fileName: path.basename(__filename)
        });
    }

    res.json(responseObj);
};


//--------------------Create-Question-Api-----------------//
// 1. By using this API we can create the questions.
// 2. you need to pass the required fields defined in the request file to the body.
const createQuestion = async (req, res) => {
    let responseObject = Util.responseFormat();
    try {
        const result = await service.createQuestion(req.body);
        responseObject = Util.response(result.code, result.data)

    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'createQuestion',
            fileName: path.basename(__filename)
        });
    }
    return res.json(responseObject);
}



//======================= GET Preview API =================================
// 1. By using this API we can see Preview of the feedback-form before submit the form.
// 
const getPreview = async (req, res) => {
    let responseObject = Util.responseFormat();
    try {
        const data = req.query;
        const arrayData = await getPreviewService(data);
        responseObject = Util.response(arrayData.code, arrayData.data)
    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'getPreview',
            fileName: path.basename(__filename)
        });
    }
    logger.info(responseObject)
    return res.json(responseObject);

}








//--------------------------create-feedback-report-------------------------//
//1.By using this api you can see the feedback report according the required fields that you pass in the body.
const createFeedbackReport = async (request, response) => {
    let responseObject = Util.responseFormat();
    try {
      
        const result = await service.createFeedbackReport(request.body);
        const questions = await service.getAllQuestionsService();
       
        
        let questionHeaders = [];
        for(const que of questions.data.list){
            questionHeaders.push({header:que.question,key: que.id, type : 'string' , isVisible : true});
        }

        let columns = [
            {header: "Username/Email", key: "user", type : 'string', isVisible : true},
            {header: "User Club", key: "level", type : 'string', isVisible : true},
            {header: "Agent", key: "agentName", type : 'string', isVisible : true},
            {header: "Chat/call/e-mail date & time", key: "feedbackDate", type : 'string', isVisible : true },
            {header: "FeedBack date & time", key: "feedbackSubmitDate", type : 'integer' , isVisible : true},
            ...questionHeaders
        ];
        result['data']['columns'] = columns;
        responseObject = Util.response(result.code, result.data)

    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'createFeeedbackReport',
            fileName: path.basename(__filename)
        });
    }
    return response.json(responseObject);
}

//Exports All Moudels here
module.exports = { updateQuestionStatus, getQuestionInfo, updateQuestionInfo, getAllQuestions, getQuestionList, createQuestion, getPreview, createFeedbackReport }
