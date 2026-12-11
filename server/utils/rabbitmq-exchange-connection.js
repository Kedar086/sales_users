"use strict"
const amqp = require("amqplib");
const chalk = require("chalk");
const { init } = require("./claim-data-rabbit");
const rabbitConfig = require("../../bin/config").rabbitmq;
const constants = require('./constants');
const rabbitmq = require("../utils/rabbitmq-connection")
const constant = require('./constants');

class RabbitMqExchangeConnection {

    async init() {
        try {
            const conn = await amqp.connect(rabbitConfig);
            this.conn = conn;
            conn.on('close', () => {
                console.error('[AMQP] Closing connection.');
                this.reconnect();
            });
            const channel = await conn.createChannel();
            this.channel = channel;
            this.assertRabbitConfig(channel);
            console.log('Rabbit running (,,)');
            return channel
        } catch (error) {
            console.log(chalk.red('Rabbit Unable to connect : ', error));
            throw new Error('Rabbit error: Connection Failure');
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

    assertRabbitConfig(channel){

        return new Promise((resolve, reject) => {

            let exchangeObj = constants.RABBIT_EXCHANGE_CONFIG;
            this.channelAssertExchange(channel, exchangeObj.exchangeName,exchangeObj.exchangeType);
            this.exchangeName = exchangeObj.exchangeName;
            let binidngArray = exchangeObj.bindings;
            for (let index in binidngArray) {
                let binding = binidngArray[index];
                let queueName = binding.queueName;
                this.channelAssertQueue(channel, queueName);
                let headers = binding.headers ? binding.headers : {};
                let routingKey = binding.routingKey ? binding.routingKey : '';
                if (routingKey != '' || headers) {
                    channel.bindQueue(queueName, exchangeObj.exchangeName, routingKey, headers)
                        .then(asserted => resolve(channel))
                        .catch(err => reject(err))
                }
                else {
                    console.log(chalk.red('headers and routing key not defined for exchange : ', exchangeObj.exchangeName));
                }

            }

        })
    }

    channelAssertExchange(channel, exchangeName, exchangeType){
        return new Promise((resolve, reject) => {
            channel.assertExchange(exchangeName, exchangeType)
                .then(asserted => resolve(channel))
                .catch(err => reject(err))
        })
    }

    channelAssertQueue(channel, queueName){
        return new Promise((resolve, reject) => {
            channel.assertQueue(queueName)
                .then(asserted => resolve(channel))
                .catch(err => reject(err))
        })
    }


    async publish(data, routingKey, opts = {}) {
        try {
            if (this.channel) {
                return await this.channel.publish(this.exchangeName, routingKey, Buffer.from(JSON.stringify(data)), opts);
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

}
module.exports = RabbitMqExchangeConnection;
