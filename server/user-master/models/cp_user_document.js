'use strict';
const sequelize= require('../../utils/db-connection').cardPlayPool;
const Sequelize=require('sequelize');


const cp_user_document= sequelize.define('cp_user_document', {
    id: {
        type: Sequelize.INTEGER(11),
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: 'id'
    },
    userId: {
        type: Sequelize.INTEGER(11),
        field: 'user_id',
        allowNull: false,
    },
    docType: {
        type: Sequelize.STRING(20),
        field: 'doc_type',
        allowNull: false,
    },
    userDocNumber: {
        type: Sequelize.STRING(100),
        field: 'user_doc_number',
        allowNull: false,
    },
    fileName: {
        type: Sequelize.STRING(255),
        field: 'file_name',
        allowNull: false,
    },
    status: {
        type: Sequelize.TINYINT(4),
        defaultValue: 0,
        field: 'status',
        allowNull: false,
    },
    author: {
        type: Sequelize.INTEGER(11),
        field: 'author',
        allowNull: false,
    },
    linuxAddedOn: {
        type: Sequelize.INTEGER(11),
        field: 'linux_modified_on',
        allowNull: false,
    },
    linuxModifiedOn: {
        type: Sequelize.INTEGER(11),
        field: 'linux_modified_on',
        allowNull: false,
    },
    remarks: {
        type: Sequelize.STRING(255),
        field: 'remarks',
        allowNull: false,
    }
}, {
    timestamps: false,
    freezeTableName: true // Model tableName will be the same as the model name
});


module.exports=cp_user_document;
