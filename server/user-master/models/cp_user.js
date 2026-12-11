'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool;
const dataType = require('sequelize');
const profile = require('./cp_user_profile');

const cpUser = sequelize.define('cp_user', {
    userId: {
        field: 'user_id',
        type: dataType.INTEGER(11),
        autoIncrement: true,
        primaryKey: true
    },
    userName: {
        field: 'user_name',
        type: dataType.STRING(100)
    },
    screenName: {
        field: 'screen_name',
        type: dataType.STRING(100)
    },
    password: {
        field: 'password',
        type: dataType.STRING(100)
    },
    email: {
        field: 'email',
        type: dataType.STRING(100)
    },
    status: {
        field: 'status',
        type: dataType.ENUM('active', 'inactive', 'facebook', 'guest', 'blocked', 'deleted', 'temp blocked', 'fixed blocked'),
        defaultValue:'inactive'
    },
    deviceId: {
        field: 'device_id',
        type: dataType.STRING(100)
    },
    referredBy: {
        field: 'referred_by',
        type: dataType.STRING(100)
    },
    activationCode: {
        field: 'activation_code',
        type: dataType.STRING(100)
    },
    isAdmin: {
        field: 'is_admin',
        type: dataType.ENUM('N', 'Y'),
        defaultValue: 'N'
    },
    ipAddress: {
        field: 'ip_address',
        type: dataType.STRING(255)
    },
    lastLogin: {
        field: 'last_login',
        type: dataType.DATE,
        allowNull: true,
        defaultValue: null,
    },
    addedOn: {
        field: 'added_on',
        type: dataType.DATE,
        allowNull: false,
        defaultValue: dataType.literal('CURRENT_TIMESTAMP'),
    },
    attempt: {
        field: 'attempt',
        type: dataType.INTEGER(11),
        allowNull: true,
        defaultValue: null,
    },
    lastFailedAttempt: {
        field: 'lastFailedAttempt',
        type: dataType.DATE,
        allowNull: true,
        defaultValue: null,
    },
    modifiedOn: {
        field: 'modified_on',
        type: dataType.DATE,
        defaultValue: dataType.literal('CURRENT_TIMESTAMP'),
        allowNull: false
    },
    isModify: {
        field: 'is_modify',
        type: dataType.ENUM('0', '1')
    },
    linuxAddedOn: {
        field: 'linux_added_on',
        type: dataType.INTEGER(11),
        defaultValue: dataType.literal('UNIX_TIMESTAMP()'),
    },
    hasTempPass : {
        field : 'hasTempPass',
        type: dataType.ENUM('0', '1'),
        defaultValue: '1'
    },
    networkId:{
        field :"network_id",
        type: dataType.INTEGER(11),
        defaultValue:0,
    }
}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});

cpUser.hasOne(profile, {
    as: 'profile',
    foreignKey: 'user_id',
});

module.exports = cpUser;
