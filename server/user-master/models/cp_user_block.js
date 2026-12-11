'use strict';
const sequelize= require('../../utils/db-connection').cardPlayPool;
const Sequelize=require('sequelize');


const cp_user_block= sequelize.define('cp_user_block', {
    id : {type: Sequelize.INTEGER,primaryKey: true,autoIncrement: true, field: 'id',allowNull: false},
    userId : {type: Sequelize.INTEGER, field: 'user_id', allowNull: false},
    blockType : {type: Sequelize.TINYINT, field: 'block_type', allowNull: false},
    status : {type: Sequelize.TINYINT, field: 'status', allowNull: false},
    startTime : {type: Sequelize.INTEGER, field: 'start_time', allowNull: true},
    endTime : {type: Sequelize.INTEGER,field: 'end_time', allowNull: true},
    blockTime : {type: Sequelize.INTEGER, field: 'block_time', allowNull: true},
    unblockTime : {type: Sequelize.INTEGER, field: 'unblock_time', allowNull: true},
    disputeTime : {type: Sequelize.INTEGER, field: 'dispute_time', allowNull: true},
    blockAdminName : {type: Sequelize.STRING, field: 'block_admin_name', allowNull: true},   
    unblockAdminName : {type: Sequelize.STRING, field: 'unblock_admin_name', allowNull: true},
    reason : {type: Sequelize.STRING, field: 'reason',allowNull: true},
    unblockRemarks : {type: Sequelize.TEXT, field: 'unblock_remarks',allowNull: true},
    remarks : {type: Sequelize.TEXT, field: 'remarks',allowNull: false},
    disputeRemark : {type: Sequelize.TEXT, field: 'dispute_remark',allowNull: true},
    userAction : {type: Sequelize.TINYINT, field: 'user_action', allowNull: true},
    disputeRaised : {type: Sequelize.TINYINT, field: 'dispute_raised', allowNull: true},
    approvedBy : {type: Sequelize.STRING, field: 'approved_by', allowNull: true},
    linuxModifiedOn : {type: Sequelize.INTEGER, field: 'linux_modified_on',allowNull: true},
    linuxAddedOn : {type: Sequelize.INTEGER, field: 'linux_added_on', allowNull: false}
}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});


module.exports=cp_user_block;
