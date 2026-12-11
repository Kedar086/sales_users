'use strict';

const approverModel = require('../models/approverModel');
const MongoDao = require('./mongo-dao');
class ApproverDao extends MongoDao {
	constructor() {
		super(approverModel);
	}
}
module.exports = new ApproverDao();