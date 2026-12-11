'use strict';
const sequelize= require('../../utils/db-connection').cardPlayPool;
const Sequelize=require('sequelize');


const cp_user_general_info= sequelize.define('cp_user_general_info', {
    userId: {
        type: Sequelize.INTEGER(11),
        field: 'user_id',
        primaryKey: true,
        allowNull: false,
    },
    popup: {
        type: Sequelize.INTEGER(11),
        field: 'popup',
        allowNull: false,
        defaultValue: 0
    },
    rummyPopup: {
        type: Sequelize.INTEGER(11),
        field: 'rummy_popup',
        allowNull: false,
        defaultValue: 0
    },
    notificationIconClick	: {
        type: Sequelize.INTEGER(11),
        field: 'notification_icon_click',
        allowNull: false,
        defaultValue: 0
    },
    userDocumentStatus: {
        type: Sequelize.TINYINT(4),
        defaultValue: 0,
        field: 'user_document_status',
        allowNull: false,
    },
    linuxAddedOn: {
        type: Sequelize.INTEGER(11),
        field: 'linux_added_on',
        allowNull: false,
        defaultValue: Sequelize.literal('UNIX_TIMESTAMP()')
    },
    linuxModifiedOn: {
        type: Sequelize.INTEGER(11),
        field: 'linux_modified_on',
        allowNull: false,
        defaultValue: Sequelize.literal('UNIX_TIMESTAMP()')
    },
    pushId: {
        type: Sequelize.TEXT,
        field: 'push_id',
        allowNull: true,
    },
    rummyPushId: {
        type: Sequelize.TEXT,
        field: 'rummy_push_id',
        allowNull: true,
    },
    pushIdAndroid: {
        type: Sequelize.TEXT,
        field: 'push_id_android',
        allowNull: true,
    },
    pushIdIos: {
        type: Sequelize.TEXT,
        field: 'push_id_ios',
        allowNull: true,
    }
}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});


module.exports=cp_user_general_info;
