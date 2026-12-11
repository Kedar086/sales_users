const unsubscribeEmailQuery = require('../dao-manager/unsubscribe-query-dao');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');

class EmailTemplateService {
    async updateEmailPreference(requestObj) {
        let responseObj = {
            code: responseCode.SUCCESS,
            data: {},
            message: ''
        };
        let query = {
            userId : 0,
            updatetourney : 0,
            bounsoffer : 0,
            addamkt : 0,
            poker : 0,
            rummy : 0,
            daily : 0,
            week : 0,
            weeklyonce : 0,
            review : 0,
            survey : 0
        };

        try {
            if(requestObj && requestObj.userId > 0){
                query.userId = requestObj.userId;
            }else{
                throw new Error("User Id is missing.");
            }
            if(requestObj.updatetourney){
                query.updatetourney = requestObj.updatetourney;
            }
            if(requestObj.bounsoffer){
                query.bounsoffer = requestObj.bounsoffer;
            }
            if(requestObj.addamkt){
                query.addamkt = requestObj.addamkt;
            }
            if(requestObj.poker){
                query.poker = requestObj.poker;
            }
            if(requestObj.rummy){
                query.rummy = requestObj.rummy;
            }
            if(requestObj.daily){
                query.daily = requestObj.daily;
            }
            if(requestObj.week){
                query.week = requestObj.week;
            }
            if(requestObj.weeklyonce){
                query.weeklyonce = requestObj.weeklyonce;
            }
            if(requestObj.review){
                query.review = requestObj.review;
            }
            if(requestObj.survey){
                query.survey = requestObj.survey;
            }
            responseObj.data = await unsubscribeEmailQuery.insert(query);
        } catch(error) {
            throw error;
        }

        return responseObj;
    }
}

module.exports = new EmailTemplateService();