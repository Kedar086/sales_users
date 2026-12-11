'use strict';

const getUserTdsReport= require('./user-tds-controller');
const getUserTransactionHistory = require('./user-purchase-withdraw-controller')

module.exports={
    getUserTdsReport,
    getUserTransactionHistory
}