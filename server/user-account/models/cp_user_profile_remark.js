'use strict';
const sequelize= require('../../utils/db-connection').cardPlayPool;
const Sequelize=require('sequelize');


const cp_user_profile_remark= sequelize.define('cp_user_profile_remarks', {
    id: {
        type: Sequelize.NUMBER,
        primaryKey: true,
        field: 'id',
        autoIncrement: true,
    },
    userId: {type: Sequelize.INTEGER,primaryKey: true, field: 'user_id'},
    remarks:{type:Sequelize.STRING,field:'remarks'},
    reason:{type:Sequelize.STRING,field:'reason'},
    isSendMail:{type:Sequelize.ENUM,values:['sent','not sent'],defaultValue:'not sent',field:'issendmail'},
    author:{type:Sequelize.STRING,field:'author'},
    desiredStatus:{type:Sequelize.ENUM, values:['active','block','pending','new_username'], defaultValue:'pending', field:'desired_status'},
    approvedBy:{type:Sequelize.STRING,field:'approved_by'},
    addedOn: {type: Sequelize.DATE, field: 'added_on'},
    approverAction:{type:Sequelize.ENUM, values:['approved','cancel','pending'], defaultValue:'pending',field:'approver_action'},
    modifiedOn: {type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false, field: 'modified_on'},
    linuxModifiedOn: {type: Sequelize.INTEGER, field: 'linux_modified_on'},

}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});


module.exports=cp_user_profile_remark;
