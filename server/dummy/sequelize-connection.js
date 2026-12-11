'use strict';
const Sequelize = require('sequelize');
const chalk = require('chalk');

const cardPlayPool = new Sequelize('cardplay', 'root',
    'igame#123', {
        timezone: '+05:30', //here you can pass timezone
        host: '192.168.3.209',
        dialect: 'mariadb',
        logging: true,
        pool: {
            max: 5,
            min: 0,
            idle: 10000
        }
    });


cardPlayPool.authenticate()
    .then(() => {
        console.log(chalk.green('Mysql Connection has been established successfully for cardPlayPool.'));
    })
    .catch(err => {
        console.log(chalk.red('Unable to connect to the cardPlayPool database: ', err));
    })