'use strict';
const Rabbit = require('./rabbit')

class RabbitTaskQueue extends Rabbit {

    constructor(queueName) {
        super(queueName);
    }
}

module.exports = new RabbitTaskQueue('task_queues');