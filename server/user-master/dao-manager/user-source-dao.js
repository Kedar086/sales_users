'use strict';
const model = require('../models/cp_user_source');
const Dao = require('./dao');

 class userSource extends Dao{
    constructor() {
        super(model);
    }
}

module.exports=new userSource();