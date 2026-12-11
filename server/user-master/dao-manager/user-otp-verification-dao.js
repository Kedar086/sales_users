'use strict';
const userOtpVerification = require('../models/user_otp_verification');
const MongoDao = require('./mongo-dao');

class UserOtpVerification extends MongoDao {

    constructor() {
        super(userOtpVerification);
    }
}

module.exports = new UserOtpVerification();