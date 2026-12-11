'use strict';
var apm = require('elastic-apm-node');
const errorQueueRabbit = require('./message_publisher');
const { asyncLocalStorage } = require('./async-local-storage');

const formatters = {    
    log (object) {
        if(object.err || object.error){
          if(apm.isStarted()){
            apm.captureError(object);
          } 
          errorQueueRabbit.publish('ERROR_LOG',object);  
        }
      return object
    }
  }

const p = require('pino')({formatters : formatters});
const logger = p.child({appName : 'user'})

const originalInfo = logger.info;
logger.info = function (...params) {
  try {
    let requestId = asyncLocalStorage?.getStore()?.get('requestId');
    if (requestId) {
      if (params.length && typeof params[0] === 'object'){
        params[0].requestId = requestId;
      }
      else{
        params.push(`RequestId is ${requestId}`);
      }
    }
    // Could have used ES6 feature proxy here.
    originalInfo.call(this, ...params)
  } catch (error) {
    throw error;
  }
}

module.exports.logger = logger;