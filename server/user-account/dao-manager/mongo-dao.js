'use strict';
const path = require('path');
const logger = require('../../utils/logger').logger;

module.exports = class MongoDao {
	constructor(model) {
		this.model = model;
	}

	async findAll(query, selectFields = {}) {
		try {
			let resp = await this.model.find(query).select(selectFields)
			.lean();
			return resp;
		} catch (error) {
			logger.error({
				error: error.stack,
				methodName: 'find',
				fileName: path.basename(__filename),
			});
			throw error;
		}
	}

	async findOne(query, selectFields) {
		try {
			let resp = await this.model
				.findOne(query)
				.select(selectFields)
				.lean();
			return resp;
		} catch (error) {
			logger.error({
				error: error,
				methodName: 'find',
				fileName: path.basename(__filename),
			});
			throw error;
		}
	}

	async aggregate(pipeline) {
		try {
			return await this.model.aggregate(pipeline);
		} catch (error) {
			logger.error({
				error: error.stack,
				methodName: 'agaggregate',
				fileName: path.basename(__filename),
			});
			throw error;
		}
	}
};
