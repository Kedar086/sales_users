const {userConnection, pokerConnection} = require("../../utils/mongo-connection");
const redisClient = require("../../utils/redis-connection");
const apiRedisClient = require("../../utils/api-redis-connection")
const mysqlConnection = require("../../utils/db-connection");
const logger = require('../../utils/logger').logger;
const RabbitMqConnectionLogs = require("../../utils/rabbitmq-connection-logs");
const RabbitMqConnection = require("../../utils/rabbitmq-connection")
const utils = require("../../utils/utils");
const path = require('path');
let healthCheckQueue;

const rabbitHealthCheck = async (client) => {
  let status = ''
  try {
    if(!healthCheckQueue){
      healthCheckQueue = new client("health_check_queue", {asserts: true, durable: false, messageTtl: 60000});
    }
    if (!healthCheckQueue.getChannelObj()) {
      await healthCheckQueue.init();
    }

    await healthCheckQueue.publish(
      JSON.stringify({
        eventData: {ms: "node_user", message: "Health check event published"},
        eventName: "HEALTH_CHECK",
        time: new Date(),
      })
    );
    status = "connected";
  } catch (error) {
    status = "disconnected";
    logger.error({
      err: error,
      methodName: "rabbitHealthCheck",
      fileName: path.basename(__filename),
    });
  }
  return status
};

const mongoHealthCheck = async (dbName) => {
  let status = "";
  try {
    let mongoResponse = await dbName?.connection?.db?.command({ ping: 1 });
    if (mongoResponse) {
      status = "connected";
    } else {
      status = "disconnected";
    }
  } catch (error) {
    status = "disconnected";
    logger.error({
      err: error,
      methodName: "mongoHealthCheck",
      fileName: path.basename(__filename),
    });
  }
  return status;
};

const redisHealthCheck = async (client) => {
  let status = "";
  try {
    let redisResponse = await client.ping();
    if (redisResponse) {
      status = "connected";
    } else {
      status = "disconnected";
    }
  } catch (error) {
    status = "disconnected";
    logger.error({
      err: error,
      methodName: "redisHealthCheck",
      fileName: path.basename(__filename),
    });
  }
  return status;
};

const sqlHealthCheck = async (dbName) => {
  let status = "";
  try {
    let sqlResponse = await dbName?.query("select 1");
    if (sqlResponse) {
      status = "connected";
    } else {
      status = "disconnected";
    }
  } catch (error) {
    status = "disconnected";
    logger.error({
      err: error,
      methodName: "sqlHealthCheck",
      fileName: path.basename(__filename),
    });
  }
  return status;
};

const healthCheck = async (req, res, next) => {
  try {
    const connection_status = {
      user_details_mongo: "",
      poker_data_mongo: "",
      redis: "",
      apiRedis:"",
      cardplay_db: "",
      cardplay_poker_db:"",
      rabbit: "",
      rabbitLogs: "",
    };

    let connection_array = await Promise.all([
      // MongoDB connection
      mongoHealthCheck(userConnection),
      mongoHealthCheck(pokerConnection),
      // Redis connection
      redisHealthCheck(redisClient),
      redisHealthCheck(apiRedisClient),

      // Mysql connection
      sqlHealthCheck(mysqlConnection.cardPlayPool),
      sqlHealthCheck(mysqlConnection.cardplayPokerPool),
      // Rabbit connection
      rabbitHealthCheck(RabbitMqConnectionLogs),
      rabbitHealthCheck(RabbitMqConnection)])

    connection_status.user_details_mongo = connection_array[0]
    connection_status.poker_data_mongo = connection_array[1]
    connection_status.redis = connection_array[2]
    connection_status.apiRedis = connection_array[3]
    connection_status.cardplay_db = connection_array[4]
    connection_status.cardplay_poker_db = connection_array[5]
    connection_status.rabbitLogs = connection_array[6]
    connection_status.rabbit = connection_array[7]


    const response = utils.responseFormat();
    response.data = connection_status;
    response.message = "success";
    Object.keys(connection_status).forEach((key) => {
      if (connection_status[key] === "disconnected") {
        response.message = "fail";
        response.code = 502;
      }
    });
    res.status(response.code).json(response);
  } catch (error) {
    logger.error({
      err: error,
      methodName: "healthCheck",
      fileName: path.basename(__filename),
    });
    throw error;
  }
};

module.exports = healthCheck;
