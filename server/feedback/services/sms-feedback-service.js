const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const logger = require('../../utils/logger').logger;
const path = require('path');
const constant = require("../../utils/constants")

class SmsFeedbackService {
    async sendFeedbackLink(requestObj) {
        const {userId,agentId} = requestObj;

        let responseObj = {
            code: responseCode.SUCCESS,
            data: {},
            message: ''
        };

        try {
            let feedBackUrl = Buffer.from(`${agentId}|${Math.floor(new Date()/1000)}`).toString('base64')

            feedBackUrl = `${constant.ADDA_HOST}/user-feedback/${feedBackUrl}`


            const res = await Util.get(constant.SHORTEN_URL,{
                "urlName":feedBackUrl
            });
            let shortenUrl = '';
            if(res.code == 200){
                shortenUrl = res.data.shortURL;
                Util.post(constant.SEND_SMS, {
                    userId: parseInt(userId),
                    devName: constant.FEEDBACK_DEV_NAME,
                    templateData: {
                        feedbackUrl:shortenUrl
                    }
                });

            }

            return responseObj;


        } catch (error) {
            responseObj.code = responseCode.SOME_INTERNAL_ERROR;
            responseObj.data = {};
            logger.error({
                err: error,
                methodName: 'sendFeedbackLink',
                fileName: path.basename(__filename)
            });
        }

        return responseObj;
    }
}

module.exports = new SmsFeedbackService();