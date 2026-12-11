"use strict"
const amqp = require("amqplib");
const chalk = require("chalk");
const rabbitConfig = require("../../bin/config").rabbitmq;

class RabbitMqConnection {

    constructor(queueName) {
        this.queueName = queueName;
    }

    async init() {
        try {
            let queueName = this.queueName;
            
            if (!(queueName && queueName.length)) {
                throw new Error("Provide queue name");
            }
            const conn = await amqp.connect(rabbitConfig);
            const channel = await conn.createChannel();
            this.channel = channel;
            // //const q = await channel.assertQueue(queueName);
            return channel;
        } catch (error) {
            console.log(chalk.red("RabbitMQ Unable to connect to the database: ", error));
            throw new Error("Rabbit error: Connection Failure");
        }
    }

    async publish(data) {
        try {
            if (this.channel) {
                return await this.channel.sendToQueue(this.queueName, Buffer.from(data));
            } else {
                console.log("channel not defined", data);
            }
        } catch (error) {
            console.log(chalk.red("RabbitMQ publish data: ", error));
        }
    }

    getChannelObj() {
        return this.channel;
    }

    async ackg() {
        this.channel.ackg();
    }

    async consume(handler) {
        try {
            this.channel.consume(this.queueName, handler, { noAck: true });
        } catch (error) {
            console.log("RabbitMq message consume error: ", error);
        }
    }

}
module.exports = RabbitMqConnection;
