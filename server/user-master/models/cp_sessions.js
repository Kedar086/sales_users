'use strict';
const DB = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');

const cp_sessions = DB.define('cp_sessions', {
    sessionId: {
        field: "session_id",
        type: Sequelize.STRING(255),
        primaryKey: true
    },
    ipAddress: {
        field: "ip_address",
        type: Sequelize.STRING(16)
    },
    userAgent: {
        field: "user_agent",
        type: Sequelize.STRING(120)
    },
    lastActivity: {
        field: "last_activity",
        type: Sequelize.INTEGER(10),
        default: Sequelize.literal('UNIX_TIMESTAMP()')
    },
    userId: {
        field: "user_id",
        type: Sequelize.INTEGER(11)
    },
    userData: {
        field: "user_data",
        type: Sequelize.STRING
    },
    loginAttempt:
    {
        field: "login_attempt",
        type: Sequelize.INTEGER(11)
    },
}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});


module.exports = cp_sessions;
