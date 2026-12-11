'use strict';
const sequelize = require('../../utils/db-connection').cardplayPokerPool
const Sequelize = require('sequelize');

const cp_loyalty = sequelize.define('cp_loyalty', {
    userId: {type: Sequelize.INTEGER, primaryKey: true, field: 'user_id'},
    totalLoyaltyPoints: {type: Sequelize.INTEGER, field: 'total_loyalty_points'},
    currentLoyaltyPoints: {type: Sequelize.STRING, field: 'current_loyalty_points'},
    unusedLoyaltyPoints: {type: Sequelize.STRING, field: 'unused_loyalty_points'},
    level: {type: Sequelize.SMALLINT, field: 'level_id'},
    grace: {type: Sequelize.INTEGER, field: 'grace'},
    thresholdDate: {type: Sequelize.DATEONLY, field: 'threshold_date'},
    lastModified: {type: Sequelize.DATE, field: 'last_modified'},
    pgpM: {type: Sequelize.FLOAT(14, 2), field: 'pgp_m'},
    pgpW: {type: Sequelize.FLOAT(14, 2), field: 'pgp_w'},
    pgpStatus: {type: Sequelize.INTEGER, field: 'pgp_status'},
    version: {type: Sequelize.BIGINT(20) , field: 'version'},
    crownsCrLevels: {type: Sequelize.STRING, field: 'crowns_cr_levels'},
    crowns: {type: Sequelize.INTEGER, field: 'total_crowns'},
    isActive: {type: Sequelize.ENUM,values: ['Yes', 'No'], field: 'is_active'},
    oldCurrentLoyalty: {type: Sequelize.INTEGER, field: 'old_current_loyalty'},
}, {
    timestamps: false,
    freezeTableName: true // Model  tableName will be the same as the model name
});
module.exports = cp_loyalty;
