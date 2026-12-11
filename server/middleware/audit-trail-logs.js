'use strict'
const Util = require('../utils/utils');
const responseCode = require('../utils/response-code');
const moment = require('moment');
const auditQueueRabbit = require('../utils/message_publisher');
const logger = require('../utils/logger').logger;
const path = require('path');
var apm = require('elastic-apm-node');

function auditTrailLogs(options = { area : ''}) {
    let activityType = '';
    let area = options.area || '';
    if (options.activityType) {
        activityType = options.activityType
    }
    return async function auditlogs(request, response, next) {
        try {
            let startTime = moment().valueOf();
            let url = request.originalUrl || request.url;
			let clientName = '';
            let clientVersion = '';
			if(request.headers.al){
				let ALInfo = JSON.parse(request.headers['al']);
				clientName = (ALInfo && ALInfo.ai && ALInfo.ai.apn) ? ALInfo.ai.apn : '';
                clientVersion = (ALInfo && ALInfo.ai && ALInfo.ai.apv) ? ALInfo.ai.apv : '';

            }
        try{
                let ip = Util.getIp(request);
                if(apm.isStarted()){
                    apm.setLabel('userip',ip);
                    apm.setLabel('userclient',clientName);
                    apm.setLabel('userclientversion',clientVersion);
                }                 
            }catch (error) {
                logger.error({
                    err: error,
                    methodName: 'auditlogs',
                    fileName: path.basename(__filename)
                });
            }

            if(!process.env.IS_AUDIT_LOG_ACTIVE || process.env.IS_AUDIT_LOG_ACTIVE != "YES" || request.method == "OPTIONS"){
                return next();
            }

            response.sendResponseLog = response.send;
            response.send = (body) => {
                try {

                    let body1 = (typeof body == 'object') ? { ...body } : JSON.parse(body);
                    let requestData = (request.method === 'GET') ? request.query : request.body;
                    if (requestData.hasOwnProperty('password')) {
                        delete requestData.password;
                    }
                    if (requestData.hasOwnProperty('mobile')) {
                        delete requestData.mobile;
                    }
                    if (requestData.hasOwnProperty('email')) {
                        delete requestData.email;
                    }
                    if (requestData.hasOwnProperty('newPassword')) {
                        delete requestData.newPassword;
                    }
                    if (requestData.hasOwnProperty('confirmPassword')) {
                        delete requestData.confirmPassword;
                    }
                    if (typeof body1 == 'object' && body1.hasOwnProperty('data')) {
                        delete body1.data;
                    }
                    let ip = Util.getIp(request);
                    let endTime = moment().valueOf();
                    var duration = endTime - startTime;
                    let log_data = {
                        url: url || '',
                        ip: ip || '',
                        act: activityType || url,
                        requestData: requestData || {},
                        message: body1.message,
                        duration: duration || 0,
                        id: request.id || '',
                        responsedata: body1 || {},
                        userid: requestData.userId || 0,
                        userAgent: request.headers['user-agent'],
                        area,
                        clientName: clientName,
                        al: request.headers['al'],
                        log_level: 'info'
                    };
                    if (requestData.hasOwnProperty('lat') && requestData.hasOwnProperty('long')) {
                        log_data.location = [requestData.long, requestData.lat];
                    }
                    auditQueueRabbit.publish('AUDIT_LOG', log_data)
                    // Util.post(constants.AUDIT_TRAIL_LOG_API, log_data)//Previously we were directly making and API call now that goes through rabbit mq

                } catch (error) {
                    logger.error({
                        err: error,
                        methodName: 'auditTrailLogs',
                        fileName: path.basename(__filename)
                    });
                }
                response.sendResponseLog(body);
            }
            next();
        } catch (error) {
            return response.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error.message));
        }
    }
}

module.exports = auditTrailLogs
