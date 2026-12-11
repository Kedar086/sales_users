'use strict';
const {userConnection} = require("../../utils/mongo-connection");
const mongoose = require("mongoose");

const campaignOfferSchema = new mongoose.Schema({
    campaignId: { type : 'ObjectId', ref: 'campaignMaster' , required :true , unique :false },
    name: {type:String, unique:true,trim:true},
    spend: {type:Number , default : 0 },
    visits: {type:Number , default : 0 },
    signup: {type:Number , default : 0 },
    startDate: {type:Date , default : null },
    endDate : {type:Date, default : null},
    remarks : { type : String} ,
    impression :  {type:Number , default : 0 },
    click :  {type:Number , default : 0 },
    installs :  {type:Number , default : 0 },
    signupCode : { type : String},
    status:{type:String, enum: ['ACTIVE', 'INACTIVE']},
    createdBy: {type:Number, default : 0},
    updatedBy :  {type:Number, default : 0},
}, {
    timestamps: true //By default, the name of two fields are createdAt and updatedAt
});

module.exports = userConnection.model('campaignOffer', campaignOfferSchema, "campaign_offer");
