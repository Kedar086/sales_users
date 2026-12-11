
const logger = require('../../utils/logger').logger
const constant = require('../../utils/constants');
const path = require('path');
const validator = require('../../utils/validator');
const util = require('../../utils/utils');
const {
    rawQueriesDao,
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');

class DPTRegistrationServices{
    static async dptSendEmailOtp ({email, resend = false, attemptLeft = -1}){
        let responseObject = util.responseFormat();
        try { 
            if(!validator.isValidEmail(email)){
                responseObject = util.response(responseCode.INVALID_EMAIL);
                return responseObject;
            }
            
            let code = util.generateOtp();  

            if (resend) {                
                let { transactionToken, modified } = await rawQueriesDao.getTempEmailDetails(email);
                if( transactionToken && transactionToken.length > 0 &&  (util.timeDiff(modified) < constant.RESEND_OTP_TIME)){
                    code = transactionToken
                }
            }   
            await rawQueriesDao.setTempEmailDetails({email, verified: 0,source: '', code});
        
            const respEmail = await util.post(constant.SEND_EMAIL, {
                devName: constant.OTP_EMAIL_USER_ACTIVATION,
                email,
                templateData: {
                    activationCode: String(code)
                }
            });
            
            logger.info({
                msg: "Email response-------",
                response: respEmail
            });

            responseObject.code = responseCode.SUCCESS; // to be changed later
            responseObject.data.otpExpireTime = constant.RESEND_OTP_TIME;
            responseObject.data.otpResendTime = constant.OTP_RESEND_TIME_SEC;
            responseObject.data.attemptLeft = attemptLeft;
            responseObject.message = "OTP has been sent to " + util.maskemail(email)

            if (attemptLeft == 0) {
                responseObject.message = responseMessage[responseCode.MAX_REDEND_EXCEED]
            }
    
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'newSendEmailOtp',
                fileName: path.basename(__filename)
            })
            throw error;
        }
        return responseObject;
    }
}



module.exports = DPTRegistrationServices;