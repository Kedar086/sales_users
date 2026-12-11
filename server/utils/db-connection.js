'use strict';
const Sequelize = require('sequelize');
const config = require('../../bin/config');
const chalk = require('chalk');

const cardPlayPool = new Sequelize(
	config.cardplayDb.database,
	config.cardplayDb.user,
	config.cardplayDb.password,
	{
		timezone: 'Asia/Calcutta', //here you can pass timezone,
		host: config.cardplayDb.host,
		dialect: process.env.NODE_ENV === 'development' ? 'mysql' : 'mariadb',
		// dialect:'mariadb',
		dialectOptions: {
			timezone: 'Asia/Calcutta',
		},
		logging: config.cardplayDb.logging,
		pool: {
			max: 25,
			min: 0,
			idle: 10000,
		},
	}
);

const cardplayPokerPool = new Sequelize(
	config.cardplayPokerDb.database,
	config.cardplayPokerDb.user,
	config.cardplayPokerDb.password,
	{
		timezone: 'Asia/Calcutta', //here you can pass timezone,
		host: config.cardplayPokerDb.host,
		dialect: process.env.NODE_ENV === 'development' ? 'mysql' : 'mariadb',
		dialectOptions: {
			timezone: 'Asia/Calcutta',
		},
		logging: config.cardplayPokerDb.logging,
		pool: {
			max: 25,
			min: 0,
			idle: 10000,
		},
	}
);

cardPlayPool
	.authenticate()
	.then(() => {
		console.log(
			chalk.green(
				'Mysql Connection has been established successfully for cardPlayPool.'
			)
		);
	})
	.catch((err) => {
		console.log(
			chalk.red('Unable to connect to the cardPlayPool database: ', err)
		);
		throw new Error('mysql error: Connection Failure');
	});

cardplayPokerPool
	.authenticate()
	.then(() => {
		console.log(
			chalk.green(
				'Mysql Connection has been established successfully for cardplayPokerPool.'
			)
		);
	})
	.catch((err) => {
		console.log(
			chalk.red(
				'Unable to connect to the cardplayPokerPool database: ',
				err
			)
		);
		throw new Error('mysql error: Connection Failure');
	});

module.exports = {
	cardPlayPool,
	cardplayPokerPool,
};
