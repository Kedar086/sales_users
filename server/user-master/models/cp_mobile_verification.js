'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');


const cp_mobile_verification = sequelize.define('cp_mobile_verification', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        field: 'id'
    },
    userId: {
        type: Sequelize.INTEGER,
        field: 'user_id'
    },
    clientTransactionId: {
        type: Sequelize.INTEGER,
        STRING: true,
        field: 'client_transaction_id'
    },
    transactionToken: {
        type: Sequelize.STRING,
        field: 'transaction_token'
    },
    imgSrc: {
        type: Sequelize.STRING,
        field: 'img_src'
    },
    dialNum: {
        type: Sequelize.STRING,
        field: 'dial_num'
    },
    mobile: {
        type: Sequelize.STRING,
        field: 'mobile'
    },
    verified: {
        type: Sequelize.TINYINT,
        field: 'verified'
    },
    alternateMobile: {
        type: Sequelize.STRING,
        field: 'alternate_mobile'
    },
    alternateNumberToken: {
        type: Sequelize.STRING,
        field: 'alternate_number_token'
    },
    alternateMobileVerification: {
        type: Sequelize.TINYINT,
        field: 'alternate_mobile_verification'
    },
    page: {
        type: Sequelize.STRING,
        field: 'page'
    },
    created: {
        type: Sequelize.DATE,
        field: 'created'
    },
    modifiedOn: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false,
        field: 'modified_on'
    },

}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});


module.exports = cp_mobile_verification;