'use strict';
const userPlatform = require('../models/user_platform');
const MongoDao = require('./mongo-dao');
 
class UserPlatFormData extends MongoDao {
 
    constructor() {
        super(userPlatform);
    }
 
}
module.exports = new UserPlatFormData();