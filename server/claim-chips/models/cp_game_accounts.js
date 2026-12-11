'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool
const Sequelize = require('sequelize');

const cp_game_accounts = sequelize.define('cp_game_accounts', {
    id: {type: Sequelize.INTEGER, primaryKey: true, field: 'id'},
    userId: {type: Sequelize.INTEGER, allowNull: false , field: 'user_id'},
    chipType: {type: Sequelize.STRING(50), allowNull: false , field: 'chip_type'},
    chips: {type: Sequelize.DOUBLE(12, 2),  allowNull: false , field: 'chips'},
    chipsInPlay: {type: Sequelize.DOUBLE(12, 2),  allowNull: false , field: 'chips_in_play'},
    version: {type: Sequelize.BIGINT(20),  allowNull: false , field: 'version'},
    status: {type: Sequelize.INTEGER,  allowNull: false , defaultValue: 0 , field: 'status'},
    entry_type: {type: Sequelize.STRING(50), defaultValue: null , field: 'chips_in_play'}
}, {
    timestamps: false,
    freezeTableName: true // Model  tableName will be the same as the model name
});
module.exports = cp_game_accounts;