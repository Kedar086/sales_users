'use strict';
const DB = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');

const cp_source = DB.define('cp_source', {
    sourceId: {
        field: "source_id",
        type: Sequelize.INTEGER(11),
        primaryKey: true
    },
    name: {
        field: "name",
        type: Sequelize.STRING
    },
    url1: {
        field: "url_1",
        type: Sequelize.STRING
    },
    url2: {
        field: "url_2",
        type: Sequelize.STRING
    },
    utmSource: {
        field: "utm_source",
        type: Sequelize.STRING
    },
    utmCampaign: {
        field: "utm_campaign",
        type: Sequelize.STRING(255)
    },
    utmContent: {
        field: "utm_content",
        type: Sequelize.STRING(255)
    },
    utmKeyword: {
        field: "utm_keyword",
        type: Sequelize.STRING(255)
    },
    utmMedium: {
        field: "utm_medium",
        type: Sequelize.STRING(255)
    },
    utmTerm: {
        field: "utm_term",
        type: Sequelize.STRING(250)
    },
    userId: {
        field: "user_id",
        allowNull: false,
        type: Sequelize.INTEGER(11)
    },
    specialTag: {
        field: "special_tag",
        type: Sequelize.STRING(100)
    },
    clientName: {
        field: "client_name",
        type: Sequelize.STRING(255)
    },
    city: {
        field: "city",
        type: Sequelize.STRING(255)
    },
    state: {
        field: "state",
        type: Sequelize.STRING(255)
    },
    country: {
        field: "country",
        type: Sequelize.STRING(255)
    },
    addedOn: {
        field: "added_on",
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
    },
    linuxAddedOn: {
        field: "linux_added_on",
        type: Sequelize.INTEGER(11),
        defaultValue: Sequelize.literal('UNIX_TIMESTAMP()'),
    },
    registerFlyerId: {
        field: 'register_flyer_id',  // register_flyer_id
        type: Sequelize.STRING(100)
    },
    ftdConvertSource: {               //   convert_source
        field: "ftd_convert_source",
        type: Sequelize.STRING
    },
    referralUrl: {               //   convert_source
        field: "referral_url",
        type: Sequelize.STRING
    },
    domainKey: {               //   convert_source
        field: "domain_key",
        type: Sequelize.STRING
    },
    sessionId: {
        field: "session_id",
        type: Sequelize.STRING
    }
}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});


module.exports = cp_source;