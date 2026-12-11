'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');

const cp_partner_module = sequelize.define('cp_partner_module', {
  Id: {type: Sequelize.INTEGER, primaryKey: true, field: 'id'},
  name: {type: Sequelize.STRING, field: 'name'}
},
{
  timestamps: false,
  freezeTableName: true,
});
module.exports = cp_partner_module;
