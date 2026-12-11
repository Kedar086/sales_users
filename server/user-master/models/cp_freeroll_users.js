'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');


const cp_freeroll_users = sequelize.define('cp_freeroll_users', {
    id: {
        type: Sequelize.INTEGER,
        primaryKey: true, 
        field: 'id'},
    userId: {
        type: Sequelize.INTEGER,
        field: 'user_id'
    },
    status: {
        type: Sequelize.STRING,
        field: 'status',
        defaultValue: 'freeroll'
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


module.exports = cp_freeroll_users;
