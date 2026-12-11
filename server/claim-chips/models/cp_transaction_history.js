'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool
const Sequelize = require('sequelize');

const cp_transaction_history = sequelize.define('cp_transaction_history', {
    id: {type: Sequelize.INTEGER, primaryKey: true, field: 'id'},
    userId: {type: Sequelize.INTEGER, allowNull: false , field: 'user_id'},
    tableId: {type: Sequelize.INTEGER, field: 'table_id', defaultValue:null},
    amount: {type: Sequelize.DOUBLE(10, 2),  allowNull: false , field: 'amount', defaultValue:0.00},
    chipType: {type: Sequelize.STRING, allowNull: false , field: 'chip_type'},
    cr_dr: {type: Sequelize.ENUM,values: ['cr', 'dr'], allowNull: false , field: 'cr_dr'},
    status: {type: Sequelize.ENUM,values: ['0','1','pending','error','opsapproved','approved','dispatch','cancelled'], allowNull: false , field: 'status'},
    gatewayId : {type: Sequelize.INTEGER, allowNull: false , field: 'gateway_id'},
    paymentMode : {type: Sequelize.STRING, field: 'payment_mode'},
    transactionId : {type: Sequelize.STRING, field: 'transaction_id'},
    remarks : {type: Sequelize.STRING, field: 'remarks'},
    transactionType: {type: Sequelize.STRING, allowNull: false , field: 'transaction_type'},
    modifiedOn: {type: Sequelize.DATE,
                defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
                allowNull: false, field: 'modified_on'},
    linuxModifiedOn: {type: Sequelize.INTEGER, allowNull: false , field: 'linux_modified_on'},
}, {
    timestamps: false,
    freezeTableName: true // Model  tableName will be the same as the model name
});
module.exports = cp_transaction_history;
