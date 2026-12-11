'use strict';
const RabbitMqConnection = require('../utils/rabbitmq-connection');
const logger = require('../utils/logger').logger;
const userConsumerHandler = require('../consumer-handler/user-consumer-handler')

class UserConsumer {

    constructor(queueName) {
        this.queueName = queueName;
        this.init();
    }

    async init() {
        try {
            const consumerOptions = { noAck: false };
            let rabbitmqConnection = new RabbitMqConnection(this.queueName, { asserts: false, prefetch: 1, consumerHandler: this.consumerHandler, consumerOptions });
            await rabbitmqConnection.init();
        } catch (error) {
            logger.error(error, "RabbitMq connection Error UserConsumer:");
        }
    }

    async consumerHandler(msg) {
        logger.info(this.queueName, 'waiting.....');
        logger.info(msg.content.toString(), "Message:");
        let response = await userConsumerHandler.eventsHandler(msg.content.toString());
        logger.info(response, "Response: Bonus queue data insertion.");
        this.channel.ack(msg);
        }
    }

module.exports = new UserConsumer('ms_user');