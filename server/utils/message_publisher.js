"use strict";
const constants = require("./constants");
const RabbitMqConnectionLogs = require("./rabbitmq-connection-logs");
const RabbitMqConnectionMessage = require("./rabbitmq-connection-message");
const RabbitMqExchangeConnection = require("./rabbitmq-exchange-connection");

let auditLogsSubs = new RabbitMqConnectionLogs("audit_log_queue");
let senecaQueue = new RabbitMqConnectionMessage("ms_seneca");
let nodeUpdateQueue = new RabbitMqConnectionMessage("node_update");
let errorLogsSubs = new RabbitMqConnectionLogs("error_log_queue");
let rabbitMqExchangeConnection = new RabbitMqExchangeConnection();

rabbitMqExchangeConnection.init();
auditLogsSubs.init();
senecaQueue.init();
nodeUpdateQueue.init();
errorLogsSubs.init();
let communication_events =[ constants.communicationEvents.SEND_SMS]
module.exports = class MessagePublisher {

    constructor() {
    }

    static async publish(eventName, eventData) {
        console.log("eventName::",eventName)
       try{
        if(!auditLogsSubs.getChannelObj()) {
            await auditLogsSubs.init();
        }
        if(!senecaQueue.getChannelObj()) {
            await senecaQueue.init();
        }
        if(!nodeUpdateQueue.getChannelObj()) {
            await nodeUpdateQueue.init();
        }
        if(!errorLogsSubs.getChannelObj()) {
            await errorLogsSubs.init();
        }
        if (!rabbitMqExchangeConnection.getChannelObj()) {
            await rabbitMqExchangeConnection.init();
        }

        if (eventName == "AUDIT_LOG") {
            auditLogsSubs.publish(JSON.stringify({ ...eventData, eventName, time: new Date() }));
        }
        if(eventName == 'login' || eventName == 'registration' || eventName == 'updateUserName' || eventName == 'autoLogin'){
            senecaQueue.publish(JSON.stringify({ eventData : {...eventData}, eventName : eventName, time: new Date() }));
        
        }
        if(eventName == 'login' || eventName == 'autoLogin'){
            let opts = { headers: { eventName } };
            rabbitMqExchangeConnection.publish({ eventData, eventName, time: new Date() }, "", opts);
        }
        if (eventName == "ERROR_LOG") {
            errorLogsSubs.publish(JSON.stringify({ data:eventData,msn : 'node.user', eventName, time: new Date() }));
        }
        if (eventName == "USER_BLOCK_UNBLOCK") {
            let opts = { headers: { 'eventName': 'USER_BLOCK_UNBLOCK'}};
            rabbitMqExchangeConnection.publish({eventData: {...eventData}, eventName: eventName, time: new Date()},
            "",opts);
        }
        if (eventName == 'DELETE_ACCOUNT_REQUEST' || eventName == 'delete_wallet_expiry' || eventName == 'APPSFLYER_SIGN_UP_REQUEST'
        || eventName == 'UPDATE_WEBENGAGE_ATTRIBUTES') {
            let opts = { headers: { eventName } };
            rabbitMqExchangeConnection.publish({ eventData, eventName, time: new Date() }, "", opts);
        }
        if(eventName == "APXOR_ATTR"){
            console.log('apxor_attr: ', eventData);
            // format for sending data on socket consumer
            let opts = { headers: { eventName } };
            rabbitMqExchangeConnection.publish({ message: eventData, event: eventName, time: new Date() }, "", opts);
        }
        
        if (eventName == 'sendToSlack') {
            let opts = { headers: { eventName } };
            rabbitMqExchangeConnection.publish({ eventData, eventName, time: new Date() }, "", opts);
        }
        if(communication_events.includes(eventName)){
            console.log("sendingSMs:")
            let opts = { headers: { eventName } };
            rabbitMqExchangeConnection.publish({ eventData, eventName, time: new Date() }, "", opts);
        }
    

    }catch(error){
        console.log(error);
    }



    }
};
