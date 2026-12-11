'use strict';
const partnerMaster = require('../models/partner_master');
const MongoDao = require('./mongo-dao');

class PartnerMaster extends MongoDao {

    constructor() {
        super(partnerMaster);
    }
}

module.exports = new PartnerMaster();
