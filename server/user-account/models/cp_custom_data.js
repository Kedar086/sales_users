'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');

const cp_custom_data = sequelize.define('cp_custom_data', {
  id: {type: Sequelize.INTEGER, primaryKey: true, field: 'id'},
  name: {type: Sequelize.STRING, field: 'name'},
  linuxModifiedOn: {type: Sequelize.INTEGER, field: 'linux_modified_on'},
  linuxAddedOn: {type: Sequelize.INTEGER, field: 'linux_added_on'},
  data: {type: Sequelize.STRING, field: 'data'},
},
{
  timestamps: false
});
module.exports = cp_custom_data;
