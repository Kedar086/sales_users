'use strict';
const rawQueriesDao = require('../dao-manager/raw-queries-dao')
const utils = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
const tokenManager = require('../../redis/token-manager');
const moment = require('moment');
const modules = require('./modules');
const Validator = require('../../utils/validator');
const constant = require('../../utils/constants');
const logger = require('../../utils/logger').logger;
const path = require("path");


module.exports = class SearchUserService {
    
    static async getUserId(req) {
        let searchType = req.body.searchType;
        let searchValue = req.body.searchValue;
        let response = utils.responseFormat(responseCode.USER_NOT_FOUND);
        try {
            let result = await rawQueriesDao.getUserId(searchType, searchValue);
            if (result) {
                response.code = responseCode.SUCCESS;
                response.data.userId = result.userId;
                response.data.userName = result.userName;
            }
            return response;
        } catch (error) {
            throw error;
        }
    }

};