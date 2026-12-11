'use strict';
const path = require('path');
const logger = require('../../utils/logger').logger;

module.exports = class MongoDao {
    constructor(model) {
        this.model = model;
    }

    async find(criteria, projection, options) {
        try {
            return await this.model.find(criteria, projection, {lean:true});
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'find',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }

    async findOne(criteria, projection, options) {
        try {
            return await this.model.findOne(criteria, projection, {lean:true});
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'findOne',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }

    async update(criteria, dataToSet, options) {
        try {
            return await this.model.updateOne(criteria, dataToSet, {lean:true});
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'update',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }

    async insert(objToSave) {
        try {
            return await this.model.create(objToSave);
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'insert',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }

}