'use strict';
const DB = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');

const cp_utm_parameters = DB.define('cp_utm_parameters', {
    userId: {
        field: "user_id",
        type: Sequelize.INTEGER(11),
        primaryKey: true,
    },
    utmMatchtype: {
        field: "utm_matchtype",
        type: Sequelize.STRING(256),
        allowNull: true,
    },
    utmDevice: {
        field: "utm_device",
        type: Sequelize.STRING(256),
        allowNull: true,
    },
    utmAdgroup: {
        field: "utm_adgroup",
        type: Sequelize.STRING(256),
        allowNull: true,
    },
    utmCreative: {
        field: "utm_creative",
        type: Sequelize.STRING(256),
        allowNull: true,
    },
    utmPlacement: {
        field: "utm_placement",
        type: Sequelize.STRING(256),
        allowNull: true,
    },
    utmAdposition: {
        field: "utm_adposition",
        type: Sequelize.STRING(256),
        allowNull: true,
    },
    signupCode: {
        field: "signup_code",
        type: Sequelize.STRING(256),
        allowNull: true,
    },
    ftdFlyerId: {             // ftd_flyer_id
        field: 'ftd_flyer_id',
        type: Sequelize.STRING
    },
    ftdSource: {
        field: "ftd_source",          // ftd_source
        type: Sequelize.STRING
    },
    ftdClientName: {
        field: "ftd_client_name",          // ftd_client_name
        type: Sequelize.STRING
    },
}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});


module.exports = cp_utm_parameters;
