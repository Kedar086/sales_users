'use strict';
const {userConnection} = require("../../utils/mongo-connection");
const mongoose = require("mongoose");

const partnerMasterSchema = new mongoose.Schema({
    name: {type:String, unique:true,trim:true},
    channelArr: {type:Array, default:[]},
    type : {type:String, enum: ['ONLINE', 'OFFLINE']},
    status:{type:String, enum: ['ACTIVE', 'INACTIVE']},
    createdBy: {type:Number, default : 0},
    updatedBy :  {type:Number, default : 0},
}, {
    timestamps: true //By default, the name of two fields are createdAt and updatedAt
});

module.exports = userConnection.model('partnerMaster', partnerMasterSchema, "partner_master");
