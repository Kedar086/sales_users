'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool
const Sequelize = require('sequelize');

const cp_crm_feedback = sequelize.define('cp_crm_feedback', {
    id: { type: Sequelize.INTEGER, primaryKey: true, field: 'id' },
    question: { type: Sequelize.STRING, field: 'question' },
    answer: { type: Sequelize.STRING, field: 'answer' },
    status: { type: Sequelize.ENUM, values: ['active', 'inactive'], defaultValue: 'active', field: 'status' },

    author: { type: Sequelize.INTEGER, field: 'author' },
    parentId: { type: Sequelize.INTEGER, field: 'parent_id' },

    ratingSlab: { type: Sequelize.STRING, field: 'rating_slab' },
    answerType: { type: Sequelize.ENUM, values: ['checkbox', 'radio', 'text'], defaultValue: 'radio', field: 'answer_type' },
    sequence: { type: Sequelize.INTEGER, field: 'sequence' },
    answerMandatory: { type: Sequelize.ENUM, values: ['yes', 'no'], defaultValue: 'yes', field: 'answer_mandatory' },
    addedOn: { type: Sequelize.DATE, field: 'added_on' },

    modifiedOn: { type: Sequelize.DATE, field: 'modified_on' },
    linuxAddedOn: { type: Sequelize.INTEGER, field: 'linux_added_on' },
    linuxModifiedOn: { type: Sequelize.INTEGER, field: 'linux_modified_on' },
}, {
    timestamps: false,
    freezeTableName: true // Model  tableName will be the same as the model name
});
module.exports = cp_crm_feedback;
