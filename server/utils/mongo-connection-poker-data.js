'use strict'

module.exports = (() => {
    const dburl = require('../../bin/config').mongoPokerDbUrl;
    const userDataMongoose = require('mongoose');
    const chalk = require('chalk');
    let db = null;
    
    const getConnectionObject = () => {
        if (db) {
            return db;
        } else {
            console.log("dburl",dburl)
            db = createConnection()
        }
    }

    const createConnection = () => {
        console.log("dburl",dburl)
        return userDataMongoose.createConnection(dburl, {
            poolSize: 4
        });
    }

    db = createConnection();

    db.on("connected", function () {
        console.log(chalk.green('Mongo poker connected successfully'));
    });

    db.on("error", function (err) {
        console.log(chalk.red('Mongo Unable to connect to the database: ', err));
        throw new Error('mongo error: Connection poker Failure');
    });

    db.once("open", function () {
        console.log("client MongoDB Connection ok ");
    });


    return {
        connection: getConnectionObject(),
    };
})();