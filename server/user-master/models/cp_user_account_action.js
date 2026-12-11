'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool;
const dataType = require('sequelize');

const cpUserAccountAction = sequelize.define('cp_user_account_action', {
    userId: {
        field: 'user_id',
        type: dataType.INTEGER(11),
        autoIncrement: true,
        primaryKey: true
    },
    status: {
        field: 'status',
        type: dataType.ENUM('DELETE-INITIATED', 'DELETE-REVERTED', 'DELETED'),
        defaultValue:'DELETE-INITIATED'
    },
    token: {
        field: "token",
        type: dataType.STRING(50)
    },
    requestRaisedAt: {
        field: 'request_raised_at',
        type: dataType.DATE
    },
    createdAt: {
        field: 'created_at',
        type: dataType.DATE,
        allowNull: false,
        defaultValue: dataType.literal('CURRENT_TIMESTAMP'),
    },
    updatedAt: {
        field: 'updated_at',
        type: dataType.DATE,
        defaultValue: dataType.literal('CURRENT_TIMESTAMP'),
        allowNull: false
    }
}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});

module.exports = cpUserAccountAction;
