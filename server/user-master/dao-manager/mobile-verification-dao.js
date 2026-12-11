'use strict';
const mobileVerification = require('../models/cp_mobile_verification');
const Dao = require('./dao');

class MobileVerification extends Dao {

    constructor() {
        super(mobileVerification);
    }
}
module.exports = new MobileVerification();