'use strict';
const sequelize= require('../../utils/db-connection').cardPlayPool;
const Sequelize=require('sequelize');


const cp_user_profile= sequelize.define('cp_user_profile', {
    userId: {type: Sequelize.INTEGER,primaryKey: true, field: 'user_id'},
    firstName: {type: Sequelize.STRING, field: 'first_name'},
    lastName: {type: Sequelize.STRING, field: 'last_name'},
    dob: {type: Sequelize.INTEGER, field: 'dob'},
    dateOfBirth: {type: Sequelize.DATEONLY, field: 'date_of_birth'},
    gender: {type: Sequelize.ENUM,values: ['male', 'female'],field: 'gender'},
    alternateNumber: {type: Sequelize.STRING, field: 'alternate_number'},
    mobile: {type: Sequelize.STRING, field: 'mobile'},
    passport: {type: Sequelize.STRING, field: 'passport_number'},
    primaryWrongNumber: {type: Sequelize.STRING, field: 'primary_wrong_number'},
    altenateWrongNumber: {type: Sequelize.STRING, field: 'alternate_wrong_number'},
    isapprovedPAN: {type: Sequelize.TINYINT, field: 'isapproved_PAN'},
    preferredNumber: {type: Sequelize.STRING, field: 'preferred_number'},
    profilePic: {type: Sequelize.STRING, field: 'profile_pic'},
    callFrom: {type: Sequelize.STRING, field: 'call_from'},
    callTo: {type: Sequelize.STRING, field: 'call_to'},
    complianceTag: {type: Sequelize.ENUM,values: ['fairplay', 'ambiguous','defaultor'], field: 'compliance_tag'},
    lastTaggedDate: {type: Sequelize.DATE, field: 'last_tagged_date'},
    isDnc: {type: Sequelize.ENUM,values: ['0', '1'], field: 'is_dnc'},
    ivrStatus: {type: Sequelize.INTEGER, field: 'ivr_status'},
    isEmailVerified : {type: Sequelize.TINYINT, defaultValue :0, field:'is_email_verified' },
    isMobileVerified : {type: Sequelize.TINYINT, defaultValue :0, field:'is_mobile_verified' },
    isAltMobileVerified : {type: Sequelize.TINYINT, defaultValue :0, field:'is_alt_mobile_verified' },
    mobileCookiecheck: {type: Sequelize.TINYINT, field: 'mobileCookiecheck'},
    networkId: {type: Sequelize.TINYINT, field: 'network_id'},
    usernameChangeCount: {type: Sequelize.INTEGER, defaultValue :0, field:'username_change_count'},
    screenNameChangeCount: {type: Sequelize.INTEGER, defaultValue :0, field:'screenname_change_count'},
    modifiedOn: {type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        allowNull: false, field: 'modified_on'},
    linuxModifiedOn: {type: Sequelize.INTEGER, field: 'linux_modified_on'},

}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});


module.exports=cp_user_profile;
