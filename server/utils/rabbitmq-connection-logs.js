'use strict'
const amqp = require('amqplib');
const chalk = require('chalk');
const rabbitConfig = require('../../bin/config').rabbitmqLogs;
const constant = require('./constants');

class RabbitMqConnection {

    constructor(queueName, options = {}) {
        this.queueName = queueName;
        this.options = options;
    }

    getChannelObj() {
        return this.channel;
    }

    async ackg() {
        this.channel.ackg();
    }

    async publish(data) {
        try {
            if (this.channel) {
                await this.channel.sendToQueue(this.queueName, Buffer.from(data));
            } else {
                console.log("channel not defined", data);
            }
        } catch (error) {
            console.log(chalk.red("RabbitMQ publish error: ", error));
        }
    }

    async reconnect() {
        let retryCount = 0;
        while (retryCount < constant.RABBITMQ_RECONNECTION_RETRYCOUNT) { // ~16 mins
            try {
                await this.init();
                console.log(chalk.green("Reconnection done for ", this.queueName));
                return;
            } catch (error) {
                if (error.message == 'Rabbit error: Connection Failure') {
                    await new Promise(resolve => setTimeout(resolve, constant.RABBITMQ_RECONNECTION_TIMEOUT));
                    continue;
                }
                break;
            }
        }
        throw new Error('Rabbit error: Unable to reconnect.');
    };

    async init() {
        try {
            if (!(this.queueName && this.queueName.length)) {
                throw new Error('Provide queue name');
            }
            const conn = await amqp.connect(rabbitConfig);
            this.conn = conn;
            const channel = await conn.createChannel();
            this.channel = channel;
            let assertProperties = {};
            if(this.options.durable != undefined){
                assertProperties.durable  = this.options.durable;
            }
            if(this.options.messageTtl != undefined){
                assertProperties.messageTtl = this.options.messageTtl;
            }
            if (this.options.asserts) {
                await channel.assertQueue(this.queueName, assertProperties)
            }
            if (this.options.prefetch) {
                await channel.prefetch(this.options.prefetch)
            }
            if (this.options.consumerHandler) {
                await channel.consume(this.queueName, this.options.consumerHandler.bind(this), this.options.consumerOptions || {})
            }
            conn.on('error', (err) => {
                if (err.message !== 'Connection closing') {
                    console.error('[AMQP] Closing connections with error message ', err.message);
                }
            });
            conn.on('close', () => {
                console.error('[AMQP] Closing connection.');
                this.reconnect();
            });
            return channel;
        }
        catch (error) {
            console.log(chalk.red('RabbitMQ Unable to connect to the database: ', error));
            throw new Error('Rabbit error: Connection Failure');
        }
    }
}

module.exports = RabbitMqConnection;
