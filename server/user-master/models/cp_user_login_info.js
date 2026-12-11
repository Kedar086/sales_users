'use strict';
const sequelize= require('../../utils/db-connection').cardPlayPool;
const Sequelize=require('sequelize');


const cp_user_login_info= sequelize.define('cp_user_login_info', {
    id: {type: Sequelize.INTEGER,primaryKey: true, field: 'id'},
    userId: {type: Sequelize.INTEGER, field: 'user_id'},
    loginOn: {type: Sequelize.DATE, field: 'login_on'},
    linuxLoginOn: {type: Sequelize.INTEGER, field: 'linux_login_on'},
    logoutOn: {type: Sequelize.DATE, field: 'logout_on'},
    timeSpent: {type: Sequelize.INTEGER,field: 'time_spent'},
    ipAddress: {type: Sequelize.STRING, field: 'ip_address'},
    country: {type: Sequelize.STRING, field: 'country'},
    state: {type: Sequelize.STRING, field: 'state'},
    city: {type: Sequelize.STRING, field: 'city'},
    deviceName: {type: Sequelize.STRING, field: 'device_name'},
    browser: {type: Sequelize.STRING, field: 'browser'},
    version: {type: Sequelize.STRING, field: 'version'},
    operatingSystem: {type: Sequelize.STRING, field: 'operating_system'},
    counter: {type: Sequelize.TINYINT, field: 'counter'},
    status: {type: Sequelize.ENUM,values: ['true', 'false'], field: 'status'},
    linuxModifiedOn: {type: Sequelize.INTEGER, field: 'linux_modified_on'},
    clientName: {type: Sequelize.STRING, field: 'client_name'},
    fingerprint: {type: Sequelize.STRING, field: 'fingerprint'},

}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});


module.exports=cp_user_login_info;
