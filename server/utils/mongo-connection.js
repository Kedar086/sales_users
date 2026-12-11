'use strict';
const userDbUrl = require('../../bin/config').mongoUrl;
const pokerDbUrl = require('../../bin/config').mongoPokerDbUrl;
const chalk = require('chalk');
const mongoose = require('mongoose');

const userConnection = mongoose.createConnection(userDbUrl, {
	useNewUrlParser: true,
	useUnifiedTopology: true,
    serverSelectionTimeoutMS: 10000,
});
const pokerConnection = mongoose.createConnection(pokerDbUrl, {
	useNewUrlParser: true,
	useUnifiedTopology: true,
    serverSelectionTimeoutMS: 10000,
});

// on connection established
userConnection.on('connected',()=>{
    console.log(chalk.green('Mongo connection established for user details'));
});
pokerConnection.on('connected',()=>{
    console.log(chalk.green('Mongo connection established for poker data'));
});

// on error accrued
userConnection.on('error',()=>{
    console.log(chalk.red('Mongo: Facing issue in user details connection'));
});
pokerConnection.on('error',()=>{
    console.log(chalk.red('Mongo: Facing issue in poker data connection'));
});

// on disconnected
userConnection.on('disconnected',()=>{
    console.log(chalk.red('Mongo: lost connection for user details'));
});
pokerConnection.on('disconnected',()=>{
    console.log(chalk.red('Mongo: lost connection for user details poker data'));
});

// If the Node process ends, close the Mongoose connection
process.on('SIGINT', () => {
	console.log(chalk.yellow('Mongo: You are being disconnected due to node process ends'))
	userConnection.close()
	pokerConnection.close()
    process.exit()
});

module.exports = { userConnection, pokerConnection };