'use strict';
const fs = require('fs');

const meetings = fs.readFileSync(__dirname + '/channel.json', 'utf-8');
const services = require('../user-master/dao-manager/');

async function insertChannel() {
    try {
        await Meeting.insertMany(meetings);
        console.log('Done!');
        process.exit();
    } catch(e) {
        console.log(e);
        process.exit();
    }
};