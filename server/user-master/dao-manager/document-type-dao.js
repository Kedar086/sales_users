'use strict';
const docType = require('../models/cp_document_type');
const path = require('path');
const logger = require('../../utils/logger').logger;
const Dao = require('./dao');

 class userDocument extends Dao{
    constructor() {
        super(docType);
    }
}

module.exports=new userDocument()