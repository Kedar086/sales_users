'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');

const cp_partner_account = sequelize.define('cp_partner_account', {
  partnerId: {type: Sequelize.INTEGER, primaryKey: true, field: 'partner_id'},
  creditLimit: {type: Sequelize.INTEGER, field: 'credit_limit'},
  amountReceived: {type: Sequelize.INTEGER, field: 'amount_received'},
  amountGranted: {type: Sequelize.INTEGER, field: 'amount_granted'},
  amountSattled: {type: Sequelize.INTEGER, field: 'amount_sattled'},
  modifiedOn: {type: Sequelize.INTEGER, field: 'modified_on'}
},
{
  timestamps: false,
  freezeTableName: true,
});
module.exports = cp_partner_account;
