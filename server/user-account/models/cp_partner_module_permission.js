'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');

const cp_partner_module_permission = sequelize.define('cp_partner_module_permission', {
  partnerId: {type: Sequelize.INTEGER, primaryKey: true, field: 'partner_id'},
  moduleId: {type: Sequelize.INTEGER, field: 'module_id'}
},
{
  timestamps: false,
  freezeTableName: true,
});
module.exports = cp_partner_module_permission;
