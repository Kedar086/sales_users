'use strict';
const sequelize = require('../../utils/db-connection').cardPlayPool;
const Sequelize = require('sequelize');


const cp_document_type = sequelize.define('cp_document_type', {
    docId: {type: Sequelize.INTEGER, primaryKey: true, autoIncrement: true, allowNull: false, field: 'doc_id'},
    docName: {type: Sequelize.STRING, field: 'doc_name', allowNull: false,},
    status: {type: Sequelize.TINYINT, field: 'status', allowNull: false,}
}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});


module.exports = cp_document_type;
