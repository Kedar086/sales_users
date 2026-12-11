'use strict';
const RabbitConnection = require('./rabbitmq-connection')

module.exports = class Rabbit {

    constructor(queueName, options = {}) {
        this.queueName = queueName;
        this.options = options;
        this.init();
    }
    async init() {
        try {
            let rabbitmqConnection = new RabbitConnection(this.queueName, this.options);
            await rabbitmqConnection.init();
            this.push = rabbitmqConnection.publish.bind(rabbitmqConnection);
        } catch (error) {
            throw error;
        }
    }

}