'use strict';
const {userConnection} = require("../../utils/mongo-connection");
const mongoose = require("mongoose");

const userInfoSchema = new mongoose.Schema({
    uid: Number,//user_id
    fn: String,//first name
    ln: String,//last name
    g: {type: String, enum: ['Male', 'Female','Other']},
    dob: String,//date of birth
    pwn: Boolean,//primary wrong number
    awn: Boolean,//alternate wrong number
    ap: Boolean,//is approved pan
    cf: String,//call from
    ct: String,// call to
    ctag: String,// compliance tag
    ltd: Date,//last tag date
    isd: Boolean,//is DNC
    ivr: Number,//ivr status
    mc: Boolean,// mobile cookie check
    accn: String,//Account Number
    bn: String,//bank name
    ba: String,//bank address
    brn: String,//branch name,
    at: String,//account type
    ifsc: String,
    pan: String,
    bypc: Boolean,//bypass account
    udt: Number,//user document type
    ud: String,//user document
    add: String,//address
    pin: String,//pincode
    cty: String,//city
    st: String,//state name
    cn: String,//country
    pup: Boolean,//popup
    nic: Boolean,//notification icon click
    uds: Number,//user document status
    pia: String,//push id android
    pios: String,//push id ios
    imv: Boolean,//is mobile verified
    iev: Boolean,//is email verified
    iamv: Boolean,//is alternate mobile verified
}, {
    timestamps: true
});

module.exports = userConnection.model('userInfo', userInfoSchema, "user_info");
