'use strict';
const {userConnection}  = require('../../utils/mongo-connection');
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    userId: {
        type: Number,
        unique: true,
        required : true
    },
    name: {
        type: String,
        required : true
    },
    userName: {
        type: String,
        unique: true,
        required : true
    },
    email: {
        type: String,
        required : true
    },
    mobile: {
        type: String,
        required : true
    },
    password: {
        type: String,
        required : true
    },
    status: {
        type: String,
        enum: ['active', 'inactive','blocked', 'deleted'],
        default:'active'
    },
    isAdmin: {
        type: String,
        enum: ['Y', 'N'],
        default:'Y'
    },
    roles:{
        type:[mongoose.Schema.ObjectId],
        ref:"role"
    },
    nid: {
        type: Number,
        default : 0
    },
    creatorId: {type:Number, default : 0},
    creatorName: {
        type: String,
        trim: true
    },
    editorId: { type: Number, default: 0 },
    editorName: {
        type: String,
        trim: true
    },
    createdBy: Number,
    updatedBy: Number,
}, {
    timestamps: true,
});

module.exports = userConnection.model('user_details', userSchema, 'user_details');