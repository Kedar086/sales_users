'use strict';

const mongoose = require('mongoose');
const {userConnection}  = require('../../utils/mongo-connection');
const approverSchema = new mongoose.Schema({
    "module": {
        "type": "String",
        "enum": ['vip_credit','vip_debit', 'autopayout','faboom_maker','faboom_approver','ticket_credit','ticket_debit'],
        "required": true
    },
    "level": {
        "type": "Number",
        "required": true
    },
    "status": {
        "type": "String",
        "enum": ['ACTIVE','INACTIVE'],
        "default": "ACTIVE",
        "required": true
    },
    "createdBy": {
        "type": "Number"
    },
     "createdByName": {
        "type": "String"
    },
    "updatedBy": {
        "type": "Number"
    },
     "updatedByName": {
        "type": "String"
    },
    "approverId": {
        "type": "Number"
    },
     "email": {
        "type": "String",
        "required": true
    },
     "userName": {
        "type": "String",
        "field": 'user_name',
        "required": true
    },
}, {
	timestamps: true
});
approverSchema.index({ module: 1, level: 1,status:1,approverId:1}, { unique: true });
module.exports = userConnection.model('approver', approverSchema, 'approver');