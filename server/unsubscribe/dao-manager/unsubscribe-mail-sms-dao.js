'use strict';
const unsubscribeMailSms = require('../models/cp_unsubscribe_mail_sms');
const Dao = require('./dao');

class UnsubscribeMailSms extends Dao {

    constructor() {
        super(unsubscribeMailSms);
    }
}

module.exports = new UnsubscribeMailSms();
