'use strict';
const path = require('path');
const logger = require('../../utils/logger').logger;

module.exports = class MongoDao {
    constructor(model) {
        this.model = model;
    }

    async find(criteria, projection, options={lean:true}) {
        try {
            return await this.model.find(criteria, projection, options);
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'find',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }

    async findOne(criteria, projection, options={lean:true}) {
        try {
            return await this.model.findOne(criteria, projection, options);
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'findOne',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }

    async update(criteria, dataToSet, options={lean:true}) {
        try {
            return await this.model.updateOne(criteria, dataToSet, options);
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'update',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }

    async updateMany(criteria, dataToSet, options={lean:true}) {
        try {
            return await this.model.updateMany(criteria, dataToSet, options);
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'updateMany',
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

    async insertMany(objToSave) {
        try {
            return await this.model.insertMany(objToSave);
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'insertMany',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }

    async bulkWrite(operations, options = {}) {
        try {
            return await this.model.bulkWrite(operations, options);
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'bulkWrite',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }

    async findOneAndUpdate(condition, update, options={lean:true}) {
        try {
            return await this.model.findOneAndUpdate(condition, update, options);
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'findOneAndUpdate',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }
}