'use strict';
const user = require('../models/cp_user_profile');
const mobileDb = require('../models/cp_mobile_verification');
const responseCode = require('../../utils/response-code');
const util = require('../../utils/utils');
const logger = require('../../utils/logger').logger;
const path = require('path');
const constant = require('../../utils/constants');
const Op = require('sequelize').Op;

class mobileVerificationServices {
    static async getProfileDetails(userId) {
        try {
            return await user.findOne({
                where: {
                    userId: userId
                }
            });
        } catch (error) {
            throw error;
        }
    }
    static async getMobileDetailsByUserId(userId) {
        try {
            return await mobileDb.findOne({
                where: {
                    userId: userId
                }
            });
        } catch (error) {
            throw error;
        }
    }
    static async findOrCreateMobileDetails({
        userId,
        mobile
    }) {
        try {
            return await mobileDb.findOrCreate({
                where: {
                    userId: userId
                },
                defaults: {
                    transactionToken: '',
                    mobile,
                    imgSrc: '',
                }
            });
        } catch (error) {
            throw error;
        }
    }

    static async isMobileNumberAvailable(mobile) {
        try {
            let result = await user.find({
                where: {
                    [Op.or]: [{
                        mobile: mobile
                    }, {
                        alternateNumber: mobile
                    }]
                }
            });
            return (!result.length);
        } catch (error) {
            throw error;
        }
    }
    static getSms(code, source) {
        let text = code + " is your igame.com OTP. Please enter the same to complete your mobile verification.";
        if (source == 'igamelive')
            text = code + "  is your igamelive OTP. Please enter the same to complete your mobile verification.";
        else if (source == 'igamein')
            text = code + "  is your igame.in OTP. Please enter the same to complete your mobile verification.";
        else if (source == 'igamegames')
            text = code + "  is your igamegames.in OTP. Please enter the same to complete your mobile verification.";
        return text;
    }
}
module.exports = mobileVerificationServices;