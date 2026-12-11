'use strict';
const Rabbit = require('./rabbit')
const { AUDIT_LOG_QUEUE_NAME } = require("./constants")
class RabbitQueue extends Rabbit {

    constructor(queueName) {
        super(queueName, { asserts: false });
    }
}

module.exports = new RabbitQueue(AUDIT_LOG_QUEUE_NAME);