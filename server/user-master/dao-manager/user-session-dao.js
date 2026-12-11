'use strict';
const model = require('../models/cp_sessions');
const Dao = require('./dao');

 class UserSession extends Dao{
    constructor() {
        super(model);
    }
}

module.exports=new UserSession();