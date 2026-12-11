'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool
const Sequelize = require('sequelize');

const cp_user_feedback = sequelize.define('cp_user_feedback', {
    feedbackId: { type: Sequelize.INTEGER, primaryKey: true, field: 'feedback_id' },
    agentName: { type: Sequelize.STRING, field: 'agent_name' },
    user: { type: Sequelize.STRING, field: 'user' },
    feedbackDate: { type: Sequelize.INTEGER, field: 'feedback_date' },
    feedbackSubmitDate: { type: Sequelize.INTEGER, field: 'feedback_submit_date' },
    source: { type: Sequelize.STRING, field: 'source' },
}, {
    timestamps: false,
    freezeTableName: true // Model  tableName will be the same as the model name
});
module.exports = cp_user_feedback;
