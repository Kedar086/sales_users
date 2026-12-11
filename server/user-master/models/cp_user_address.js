'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');


const cp_user_address = sequelize.define('cp_user_address', {
    userId: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        field: 'user_id'
    },
    address: {
        type: Sequelize.STRING,
        field: 'address'
    },
    pincode: {
        type: Sequelize.STRING,
        field: 'pincode'
    },
    city: {
        type: Sequelize.STRING,
        field: 'city'
    },
    stateId: {
        type: Sequelize.INTEGER,
        field: 'state_id'
    },
    country: {
        type: Sequelize.STRING, field: 'country'
    },
    modifiedOn: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false,
        field: 'modified_on'
    },
    linuxModifiedOn: {
        type: Sequelize.INTEGER,
        field: 'linux_modified_on'
    },

}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});


module.exports = cp_user_address;
