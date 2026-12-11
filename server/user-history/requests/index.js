'use strict';

const bonusHistory = require('./bonus-history-request');
const purchaseHistory = require('./purchase-transaction-request');
const redeemHistory = require('./redeem-history-request');
const tdsHistory = require('./user-tds-request');
const transactionHistory = require('./transaction-request')

module.exports = {
    bonusHistory,
    purchaseHistory,
    redeemHistory,
    tdsHistory,
    transactionHistory
}