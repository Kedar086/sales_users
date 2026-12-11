'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool; 
const Sequelize = require('sequelize');

const cp_office_user_game_play= sequelize.define('cp_office_user_game_play', {
    id: {
        type: Sequelize.NUMBER,
        primaryKey: true,
        field: 'id',
        autoIncrement: true,
    },
    userName: {
        type: Sequelize.STRING,
        field: 'user_name',
    },
    pokerCash: {
        type: Sequelize.ENUM,
        values: ['0', '1'],
        field: 'poker_cash',
    },
    pokerFreeroll:{
        type: Sequelize.ENUM,
        values: ['0', '1'],
        field: 'poker_freeroll',
    },
    rummyCash: {
        type: Sequelize.ENUM,
        values: ['0', '1'],
        field: 'rummy_cash',
    },
    rummyPractice : {
        type: Sequelize.ENUM,
        values: ['0', '1'],
        field: 'rummy_practice',
    },
    modifiedOn: {type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false, field: 'modified_on'},

}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});

module.exports=cp_office_user_game_play;