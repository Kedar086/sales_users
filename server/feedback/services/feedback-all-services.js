const Util = require("../../utils/utils");
const responseCode = require("../../utils/response-code");

const logger = require("../../utils/logger").logger;
const feedbackDao = require("../dao-manager/feedback-dao");
const responseMessage = require("../../utils/response-message");
const rawQueriesDao = require("../dao-manager/raw-queries-dao");
const {
  isQuestionIdExists,
  getQuestionInfo,getAllQuestions,mainQuesSql,subQuesSql
} = require("../dao-manager/raw-queries-dao");
const path = require("path");
const moment = require("moment");

//======================= services: Get Quesiton Info Service =================================
const getQuestionInfoService = async (requestObj) => {
  let responseObject = {
    code: responseCode.SUCCESS,
    data: {},
    message: ''
  };
  try {
    let id = requestObj.id;
    const data = await getQuestionInfo(id);
    if (data.length >= 1) {
      let realObject = data[0];
      let parseData = JSON.parse(JSON.stringify(realObject))
      parseData.answer = JSON.parse(parseData.answer)
      if(parseData.ratingSlab[0]=='['){
        parseData.ratingSlab = JSON.parse(parseData.ratingSlab)
      }
      responseObject.data = parseData;
    }
  } catch (error) {
    responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
    logger.error({
      err: error,
      stack: error.stack,
      methodName: 'getQuestionInfo',
      fileName: path.basename(__filename)
    });
  }
  return responseObject;

}


//======================= services: Update Quesiton Info Service =================================
const updateQuestionInfoService = async (id, dataObject) => {
  let responseObject = {
    code: responseCode.SUCCESS,
    data: {},
    message: ''
  };
  try {
    


        // dataObject.answer=JSON.stringify(dataObject.answer);
        if(dataObject.answerType=="text")
        {
          dataObject.ratingSlab="false";
        }
       
        dataObject.linuxAddedOn = Math.floor(new Date().getTime() / 1000);
        dataObject.linuxModifiedOn = Math.floor(new Date().getTime() / 1000);
        await feedbackDao.update({ id }, dataObject);
        responseObject.data = {};
        

  } catch (error) {
    responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
    logger.error({
      err: error,
      stack: error.stack,
      methodName: 'updateQuestionInfo',
      fileName: path.basename(__filename)
    });
  }
  return responseObject;

}


//======================= services: Update Quesiton Status Service =================================
const updateQuestionStatusService = async (id, dataObject) => {
  let responseObject = {
    code: responseCode.SUCCESS,
    data: {},
    message: ''
  };
  try {
        
        dataObject.linuxAddedOn = Math.floor(new Date().getTime() / 1000);
        dataObject.linuxModifiedOn = Math.floor(new Date().getTime() / 1000);
        await feedbackDao.update({ id }, dataObject);
        responseObject.data = {};
 

  } catch (error) {
    responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
    logger.error({
      err: error,
      stack: error.stack,
      methodName: 'updateQuestionStatus',
      fileName: path.basename(__filename)
    });
  }
  return responseObject;

}


//---------------Get All Question Service-----------------//
const getAllQuestionsService = async () => {
  let responseObj = Util.responseFormat();
  try {
    //get all the questions in the list
   let list = await getAllQuestions();
   responseObj.data={list};
  } catch (error) {
    responseObj = Util.response(responseCode.SOME_INTERNAL_ERROR, null);
    logger.error({
      err: error,
      stack: error.stack,
      methodName: "getAllQuestions",
      fileName: path.basename(__filename),
    });
  }
  return responseObj;
};


//-----------------------Get Question List APi------------------//
const getQuestionList = async (callFrom) => {
  let responseObj = Util.responseFormat();
  
  let mainQuesArr;
  try {
    let list = [];
    
    mainQuesArr = await mainQuesSql(callFrom);
    
    for (const mainQues of mainQuesArr) {
      //get all the subquestions related to the iterating question in the loop.
      let sql_subarr=await subQuesSql(mainQues,callFrom);
      mainQues['subQuestions'] = sql_subarr;
      list.push(mainQues);


    }


    responseObj.data = {list};

  } catch (error) {
    responseObj = Util.response(responseCode.SOME_INTERNAL_ERROR, null);
    logger.error({
      err: error,
      stack: error.stack,
      methodName: "getQuestionList",
      fileName: path.basename(__filename),
    });
  }
 
  return responseObj;
};

//----------------------Create Question List Api---------------------//
const createQuestion = async (requestObj) => {
  let responseObj = Util.responseFormat();
  try {
    //time conversion 
    requestObj.linuxAddedOn = moment().unix();
    requestObj.linuxModifiedOn = moment().unix();
    requestObj.answer = JSON.stringify(requestObj.answer);
    //adding the input object in our database

    if(!requestObj.ratingSlab){
      requestObj.ratingSlab="false"
    }
    if(requestObj.answerType=="text"){
      requestObj.ratingSlab="false"
      requestObj.answer="[]"
    }
    responseObj.data = await feedbackDao.insert(requestObj);
  } catch (error) {
    responseObj = Util.response(responseCode.SOME_INTERNAL_ERROR, null);
    logger.error({
      err: error,
      stack: error.stack,
      methodName: "createQuestion",
      fileName: path.basename(__filename),
    });
  }
  return responseObj;
};

//======================= services: Get Quesiton Info Service =================================
const getPreviewService = async (requestObj) => {
  let responseObject = {
    code: responseCode.SUCCESS,
    message: '',
    data: {}
  };
  try {

    // performing destructuring 
    let { answer, question, parentId, ratingSlab, answerType, status, sequence, answerMandatory } = requestObj;
    let questions = await getQuestionList('frontend')
    let questionArrayData = questions.data.list
    if (answer) {
      answer=answer.trim();
      answer = answer.split(',');
    }
    if(!answer){
      answer=[''];
    }
    if (ratingSlab) {
      ratingSlab = ratingSlab.split(',');
      logger.info(ratingSlab)
    }
    question = question.trim();

    // when ParentId is parent in params
    let reviewObject = {
      'id': "test",
      'question': question,
      'answer': answer,
      'answerType': answerType,
      'author': 'preview',
      'ratingSlab': ratingSlab,
      'status': status,
      'sequence': sequence,
      'answerMandatory': answerMandatory,
      'answerType': answerType,
    };

    // when parentId is not present in params
    let reviewObjectParent = {
      'ques_id': "test",
      'question': question,
      'answer': answer,
      'answerType': answerType,
      'author': 'preview',
      'status': status

    }
    if(parentId==0){
      parentId=null;
    }
    
    if (parentId != null || parentId ) {
      for (let i = 0; i < questionArrayData.length; i++) {
        if (questionArrayData[i].id == parentId) {
          if (questionArrayData[i].subQuestions.length != 0) {
            questionArrayData[i].subQuestions.push(reviewObject)
          } else {
            questionArrayData[i].subQuestions.push(reviewObject)
          }
        }
      }
      responseObject.message = responseMessage[responseCode.SUCCESS]
     
      responseObject.data ={list:questionArrayData};
      return responseObject;
    
    } else {
      responseObject.message = responseMessage[responseCode.SUCCESS]
      questionArrayData.push(reviewObjectParent)
     
      responseObject.data ={list:questionArrayData};
      return responseObject;
    }

  } catch (error) {
    responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
    logger.error({
      err: error,
      stack: error.stack,
      methodName: 'getPreviewService',
      fileName: path.basename(__filename)
    });
  }
  return  responseObject;

}








//-------------------------create feedback report-----------------------//
const createFeedbackReport = async (requestObj) => {
  let responseObj = Util.responseFormat();
  try {
    let { toDate, fromDate, agentName, user } = requestObj;
    //time conversion 
    fromDate = moment(fromDate).unix();
    toDate = moment(toDate).unix();
    
    let mainQuery;
    let list = [];
    let object;
    
     //getting the data of the report according the fields specified.
     mainQuery = await rawQueriesDao.createFeedbackReport(fromDate, toDate,agentName,user);
    for (let row of mainQuery) {
      //getting user club and other data through iterating the loop
      let userData = await rawQueriesDao.createFeedbackReportjoins(row);
      //getting answers according to feedback_id
      let answerquery = await rawQueriesDao.createFeedbackReportanswers(row);
      let answer = {};
      for (let value of answerquery) {
        answer[value.question_id] = value.answer;
      }

      object = {
        level: userData[0] ? userData[0].level : "NA",
        user: userData[0] ? userData[0].userName : row.user,
        agentName: row.agent_name,
        feedbackDate: row.feedback_date,
        feedbackSubmitDate: row.feedback_submit_date,
        answer: answer,
      };

      list.push(object);
  
    }
    responseObj.data = {list};
  } catch (error) {
    responseObj = Util.response(responseCode.SOME_INTERNAL_ERROR, null);
    logger.error({
      err: error,
      stack: error.stack,
      methodName: "createFeedbackReport",
      fileName: path.basename(__filename),
    });
  }
  return responseObj;
};

// All Modules exporst here
module.exports = { getQuestionInfoService, updateQuestionInfoService, updateQuestionStatusService, getAllQuestionsService, getQuestionList, createQuestion, getPreviewService, createFeedbackReport }
