'use strict';
const {userDocumentDao, documentTypeDao, userGeneralInfoDao, userDao} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const constant = require('../../utils/constants');
const Util = require('../../utils/utils');
const uploadManager = require('../../utils/upload-manager');
const logger = require('../../utils/logger').logger;
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
const config = require('../../../bin/config')

const uploadUserDocument = async (requestObject) => {
    let code = responseCode.SUCCESS;
    let message = null;
    try {
        let imageDetails = requestObject.imageFile;
        let documentType = await documentTypeDao.findOne({status: 1, docType: requestObject.docType}, []);

        let query = {
            userId: requestObject.userId,
            [Op.or]: [{docType: requestObject.docType}, {userDocNumber: requestObject.idNumber}]
        };

        let userDocument = await userDocumentDao.findOne(query)
        // todo check remove validation by idnumber
        if (userDocument) {
            code = responseCode.SOME_INTERNAL_ERROR;
            if (userDocument.docType === requestObject.docType) {
                message = `${documentType.docName} already exists in system.`
            } else {
                message = `Document uploaded is already attached with user.`
            }
            return {
                code: code,
                data: {},
                message
            }
        } else {

            let filename = imageDetails.name.toString();
            filename=filename.replace(/ /g,"_");
            let imageName = new Date().getTime() + filename;
            // upload image

            let fileUploadStatus;
            if (config.imageUpload && config.imageUpload.S3Bucket.status === 'ACTIVE') {             // image upload to s3
                fileUploadStatus= await uploadManager.uploadFilesOnS3WithFileName(imageDetails, imageName)
            } else {
                fileUploadStatus=await uploadManager.uploadFiles(imageDetails, imageName)
            }

            if (fileUploadStatus.responseCode === responseCode.SUCCESS) {
                let currentTime = (+new Date()) / 1000;
                let dataToInsertInUserDoc = {
                    userId: requestObject.userId,
                    docType: requestObject.docType,
                    userDocNumber: requestObject.idNumber,
                    fileName: imageName,
                    author: requestObject.userId,
                    remarks: requestObject.remark,
                    linuxAddedOn: currentTime,
                    linuxModifiedOn: currentTime,
                };

                userDocumentDao.insert(dataToInsertInUserDoc);

                let dataToUpdateingeneralInfo = {
                    userDocumentStatus: 2,
                    linuxAddedOn: currentTime,
                    linuxModifiedOn: currentTime,
                };
                let criteria = {
                    userId: requestObject.userId,
                };

                userGeneralInfoDao.upsert(dataToUpdateingeneralInfo, criteria);

                if (requestObject.fromPage === 'profile') {
                    let userData = await userDao.findOne(criteria, ['userName']);
                    // todo update history

                    Util.post(constant.DOC_UPLOAD_EMAIL, {
                        userName: userData.userName,
                        userId: requestObject.userId,
                        templateId: 135,
                    });
                }

                return {
                    code: code,
                    data: {},
                }
            }else {
                return {
                    code: fileUploadStatus.responseCode,
                    data: {},
                }
            }



        }
    } catch (error) {
        throw error;
    }

};

module.exports = uploadUserDocument;