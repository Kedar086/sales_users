'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');


const cp_network_users = sequelize.define('cp_network_users', {
    userId: {
        type: Sequelize.INTEGER,
        primaryKey: true, 
        field: 'user_id'
    },
    networkId: {
        type: Sequelize.INTEGER,
        field: 'network_id',
    },   
    refUserId: {
        type: Sequelize.STRING,
        field: 'ref_user_id',
    },
    refUserName: {
        type: Sequelize.STRING,
        field: 'ref_user_name',
    },
    rakebackUser: {
        type: Sequelize.TINYINT,
        defaultValue: 0,
        field: 'rakeback_user',
    },
    linuxModifiedOn: {
        type: Sequelize.INTEGER,
        field: 'linux_modified_on'
    },
    linuxAddedOn: {
        field: "linux_added_on",
        type: Sequelize.INTEGER(11),
        defaultValue: Sequelize.literal('UNIX_TIMESTAMP()'),
    }

}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});


module.exports = cp_network_users;
