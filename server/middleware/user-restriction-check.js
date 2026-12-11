"use strict";
const config = require('../../bin/config');
const utils = require('../utils/utils');
//const moment = require('moment');
const responseCode = require('../utils/response-code');
const responseMessage = require('../utils/response-message');
const {
    userRestrictionCheckServices
} = require('../user-master/services');
let allowedAttempt = config.allowedAttempt
let timeToBlock = config.timeToBlock
const logger = require('../utils/logger').logger;
const path = require('path');
const moment = require('moment-timezone');
const gethashValueFromRedis = require('../utils/get-sys-props-from-redis');
const { SYSTEM_PROPERTY_KEY, SYSTEM_PROPERTIES } = require('../utils/constants');

function userRestrictionCheck(options = {}) {

    return async function restrictionCheck(request, response, next) {
        try {
            request.body.ip = utils.getIp(request);
            let requestParams = request.body;
            if (options.action) {
                requestParams.action = options.action;
            } else {
                next();
                return
            }
            let resp = await getUserRestrictionCheck(requestParams, options)
            logger.info({
                resp,
                msg:'getUserRestrictionCheck'
            })
            if (resp.code === responseCode.SUCCESS) {
                requestParams.attemptLeft = resp.data.attemptLeft
                let query = resp.data.query;
                response.sendResponseCheck = response.send;
                response.send = async (body) => {
                    let body1 = JSON.parse(body);
                    if (body1.code === responseCode.SUCCESS && options.isSucessUpdate == true) {
                        // let query = {
                        //     userId,
                        //     action: requestParams.action
                        // }
                        let dataToUpdate = {
                            attempt: 0
                        }

                        console.log({query, msg: 'updation query---------------'});

                        let resp = await userRestrictionCheckServices.updateUserRestriction(query, dataToUpdate)
                    }
                    if (body1.code != responseCode.SUCCESS &&  'attemptLeft' in body1.data && body1.data.attemptLeft == 0) {
                        let unblockTime = moment(resp.data.lastUpdatedTime).add(timeToBlock[requestParams.action], 'minutes').tz("Asia/Kolkata").format('hh:mm A');
                        body1.code = responseCode.MULTIPLE_ATTEMPT;
                        body1.message = responseMessage[responseCode.MULTIPLE_ATTEMPT] + unblockTime  // todo  change
                        body1 = JSON.stringify(body1)
                        response.sendResponseCheck(body1)
                        return
                    }       
                    response.sendResponseCheck(body)
                };
                next()
            } else {
                return response.json(resp);
            }


        } catch (error) {
            logger.error({
                err: error,
                stack: error.stack,
                methodName: 'restrictionCheck',
                fileName: path.basename(__filename),
            });
            return response.json(utils.response(responseCode.SOME_INTERNAL_ERROR));
        }
    };
}


async function getUserRestrictionCheck(params, options) {
    logger.info({params}, '-> params');
    logger.info({ip: params.ip}, '-> params.ip');
    let response = utils.responseFormat(responseCode.SUCCESS)
    try {
        let userId = params.userId || ''
        let user = ''
        //response.data.userId = userId
        if (userId == '') {
            let user1 = params.user || params.mobile;
            user1 = params.otpType == 'DPT' ? params.email : user1;
            let userData = await userRestrictionCheckServices.getUserId(user1)
            if (userData && userData.data == null) {
                user = params.user || params.mobile
            //    response.data.userId = params.mobile
            } else {
                userId = userData.data.userId
            //    response.data.userId = userData.data.userId
            }
            
        }
        let query = {
            action: params.action
        };
        if (userId != '') {
            query.userId = userId
        }
        if (user != '') {
            query.user = user
        }
        response.data.query = query;
        let userRestData = await userRestrictionCheckServices.getUserRestrictionData(query);
        if (userRestData.code == 200) {
            let data = userRestData.data;
            if (Object.keys(data).length) {
                let byPassOtpLimit = false;
                let mobile = params.user || params.mobile;
                // by kedar
                // let bypassRestriction = await gethashValueFromRedis(SYSTEM_PROPERTY_KEY,[SYSTEM_PROPERTIES.BYPASSED_MOBILES_FROM_RESTRICTION, SYSTEM_PROPERTIES.BYPASSED_IPS_FROM_RESTRICTION]);
                // logger.info(bypassRestriction, '-> bypassRestriction');
                // if (bypassRestriction.code == responseCode.SUCCESS && bypassRestriction.data) {
                //     if ((bypassRestriction.data.bypassedMobilesFromRegRestriction && bypassRestriction.data.bypassedMobilesFromRegRestriction.includes(mobile)) || (bypassRestriction.data.bypassedIpsFromRestriction && bypassRestriction.data.bypassedIpsFromRestriction.includes(params.ip))) {
                //         byPassOtpLimit = true;
                //     }
                // }
                // logger.info({byPassOtpLimit}, '-> byPassOtpLimit');
                // by kedar
                if (!byPassOtpLimit && (params.action == 'REGISTER_SEND_OTP' && data.totalAttempt >= allowedAttempt['REGISTER_SEND_OTP_LIFE_TIME']))  {

                    let dataToInsert = {
                        user : userId || user,
                        action : params.action,
                        deviceId : params.deviceId,
                    };
                    userRestrictionCheckServices.addUserRestrictionLimitHistory(dataToInsert)
                    
                    
                    response.data.attemptLeft = 0;
                    response.code = responseCode.MAX_USER_ALLOWED;
                    response.message = responseMessage[responseCode.MAX_USER_ALLOWED];
                    return response
                }
                let currentTime = moment(new Date())
                let lastUpdatedTime = moment(data.blockTime)

                let diffTime = currentTime.diff(lastUpdatedTime, 'minutes') // minutes
                
                if (diffTime >= timeToBlock[params.action]) {
                    let dataToUpdate = {
                        attempt: 1,
                        $inc: {
                            totalAttempt: 1                               
                        },
                        blockTime : new Date()
                    }
    
                    if (options.isUpdate) {
                        userRestrictionCheckServices.updateUserRestriction(query, dataToUpdate)
                    }
                    response.data.attemptLeft = allowedAttempt[params.action] - 1
                    response.data.lastUpdatedTime = lastUpdatedTime
                    return response
                } else {
                    if (data.attempt >= allowedAttempt[params.action] 
                      //  || (options.isSucessUpdate && (data.attempt + 1) >= allowedAttempt[params.action])
                        ) {
                        //user attempt is greater than allowed
                        let dataToUpdate = {
                            $inc: {
                                attempt: 1,
                                totalAttempt : 1                               
                            }
                        }
                        if (options.isUpdate) {
                            userRestrictionCheckServices.updateUserRestriction(query, dataToUpdate)
                        }    
                        
                        let dataToInsert = {
                            user : userId || user,
                            action : params.action,
                            deviceId : params.deviceId,
                        };
                        userRestrictionCheckServices.addUserRestrictionLimitHistory(dataToInsert)
                        
                   
                        let unblockTime = moment(lastUpdatedTime).add(timeToBlock[params.action], 'minutes').tz("Asia/Kolkata").format('hh:mm A');
                        response.data.attemptLeft = 0;
                        response.code = responseCode.MULTIPLE_ATTEMPT;
                        response.message = responseMessage[responseCode.MULTIPLE_ATTEMPT] + unblockTime  // todo  change
                        response.data.lastUpdatedTime = lastUpdatedTime
                        return response

                    } else {
                        let dataToUpdate = {
                            $inc: {
                                attempt: 1,
                                totalAttempt : 1
                            },
                        //    blockTime : new Date()
                        }
                        if (options.isUpdate) {
                            userRestrictionCheckServices.updateUserRestriction(query, dataToUpdate)
                        }
                        
                        let attemptLeft = allowedAttempt[params.action] - (data.attempt + 1 )
                                        
                        response.data.attemptLeft = attemptLeft;
                        response.data.lastUpdatedTime = lastUpdatedTime
                        return response
                    }

                }
            }
        } else {
            return response
        }

    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'getUserRestrictionCheck',
            fileName: path.basename(__filename),
        });

        return response
    }

}


module.exports = userRestrictionCheck;

if (require.main === module) {

    (function () {
        console.log("seneca::::::::", seneca)
        seneca.push({
            userId: 2429577
        }, 'registration')
    })()
}