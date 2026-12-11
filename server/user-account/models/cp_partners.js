'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');

const cp_partners = sequelize.define('cp_partners', {
  partnerId: {type: Sequelize.INTEGER, primaryKey: true, field: 'partner_id'},
  userId: {type: Sequelize.INTEGER, field: 'user_id'},
  name: {type: Sequelize.STRING, field: 'name'},
  percent: {type: Sequelize.INTEGER, field: 'percent'},
  percentFee: {type: Sequelize.INTEGER, field: 'percent_fee'},
  authorId: {type: Sequelize.INTEGER, field: 'author_id'},
  approverId: {type: Sequelize.INTEGER, field: 'approver_id'},
  addedOn: {type: Sequelize.DATE, field: 'added_on'},
},
{
  timestamps: false
});
module.exports = cp_partners;
