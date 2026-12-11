'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');

const cp_unsubscribe_mail_sms = sequelize.define('cp_unsubscribe_mail_sms', {
    id: {
        field: 'id',
        type: Sequelize.INTEGER(11),
        primaryKey: true,
        autoIncrement: true
    },
    userName: {
        field: 'user_name',
        type: Sequelize.STRING(100),
    },
    mail: {
        field: 'mail',
        type: Sequelize.ENUM('subscribe','unsubscribe'),
        defaultValue: 'subscribe'
    },
    sms: {
        field: 'sms',
        type: Sequelize.ENUM('subscribe','unsubscribe'),
        defaultValue: 'subscribe'
    },
    smsReason: {
        field: 'sms_reason',
        type: Sequelize.STRING(100)
    },
    addedOn: {
        field: 'added_on',
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false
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

module.exports = cp_unsubscribe_mail_sms;