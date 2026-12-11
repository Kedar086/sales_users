'use strict';
const feedback = require('../models/cp_crm_feedback');
const Dao = require('./dao');

class FeedbackData extends Dao {

    constructor() {
        super(feedback);
    }
}

module.exports = new FeedbackData();