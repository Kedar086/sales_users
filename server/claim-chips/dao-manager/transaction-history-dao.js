'use strict';
const transaction_history = require('../models/cp_transaction_history');
const Dao = require('./dao');

class TransactionHistoryData extends Dao {

    constructor() {
        super(transaction_history);
    }
}

module.exports = new TransactionHistoryData();