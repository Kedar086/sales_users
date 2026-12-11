'use strict';
const sequelize= require('../../utils/db-connection').cardPlayPool;
const Sequelize=require('sequelize');


const cp_user_tds= sequelize.define('cp_user_tds', {
    id: {type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, field: 'id'},
    userId: {type: Sequelize.INTEGER, field: 'user_id'},
    amount: {type: Sequelize.INTEGER, field: 'amount'},
    winningAmount: {type: Sequelize.INTEGER,defaultValue:0, field: 'winning_amount'},
    challanNo: {type: Sequelize.STRING,defaultValue:'0', field: 'challan_no'},
    addedOn: {type: Sequelize.DATE, field: 'added_on'},
    crDr: {type: Sequelize.ENUM,values: ['cr', 'dr'], field: 'cr_dr'},
    modifiedOn: {type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false, field: 'modified_on'},
    linuxModifiedOn: {type: Sequelize.INTEGER, field: 'linux_modified_on'},

}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});


module.exports=cp_user_tds;
