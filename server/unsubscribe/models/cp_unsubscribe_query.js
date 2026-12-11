'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');

const cp_unsubscribe_query = sequelize.define('cp_unsubscribe_query', {
    id: {
        field: 'id',
        type: Sequelize.INTEGER(11),
        primaryKey: true,
        autoIncrement: true
    },
    userId: {
        field: 'user_id',
        type: Sequelize.INTEGER(11),
    },
    updatetourney: {
        field: 'updatetourney',
        type: Sequelize.STRING(100),
    },
    bounsoffer: {
        field: 'bounsoffer',
        type: Sequelize.STRING(100)
    },
    addamkt: {
        field: 'addamkt',
        type: Sequelize.STRING(100)
    },
    poker: {
        field: 'poker',
        type: Sequelize.STRING(100)
    },
    rummy: {
        field: 'rummy',
        type: Sequelize.STRING(100)
    },
    daily: {
        field: 'daily',
        type: Sequelize.STRING(100)
    },
    week: {
        field: 'week',
        type: Sequelize.STRING(100)
    },
    weeklyonce: {
        field: 'weeklyonce',
        type: Sequelize.STRING(100)
    },
    review: {
        field: 'review',
        type: Sequelize.STRING(100)
    },
    survey: {
        field: 'survey',
        type: Sequelize.STRING(100)
    },
    modifiedOn: {
        field: 'modified_on',
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false
    }
}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});

module.exports = cp_unsubscribe_query;