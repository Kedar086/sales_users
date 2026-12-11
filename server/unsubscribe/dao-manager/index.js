'use strict';

const unsubscribeQueryDao = require('./unsubscribe-query-dao');
const emailSmsUnsubscribeDao = require('./unsubscribe-mail-sms-dao');

module.exports = {
    unsubscribeQueryDao,
    emailSmsUnsubscribeDao
};