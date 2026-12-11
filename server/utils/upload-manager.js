'use strict';
const Util = require('../utils/utils');
const config = require('../../bin/config');
const responseCode = require('../utils/response-code');
const async = require('async');
const constant = require('./constants');
const Path = require('path');
const fs = require('fs');
const AWS = require('aws-sdk');
const mime = require('mime-types');


AWS.config.update({
    accessKeyId: config.s3BucketCredentials.accessKeyId,
    secretAccessKey: config.s3BucketCredentials.secretAccessKey
});

const s3 = new AWS.S3();

const uploadFilesOnS3WithFileName = function (fileData, imageName) {
    return new Promise((resolve,reject) => {
        let code = responseCode.SUCCESS;
        let imageFile = false;
        let isStaticFile = false;
        let ext;
        let dataToUpload;

        let filename = fileData.name.toString();
        ext = filename.substr(filename.lastIndexOf('.'));
        let videosFilesExt = ['.3gp', '.3GP', '.mp4', '.MP4', '.avi', '.AVI'];
        let imageFilesExt = ['.jpg', '.JPG', '.jpeg', '.JPEG', '.png', '.PNG'];
        let files = ['.pdf', '.doc', '.docx', '.csv', '.xls'];


        if (ext) {
            if (imageFilesExt.indexOf(ext) >= 0) {
                imageFile = true
            } else if (files.indexOf(ext) >= 0) {
                isStaticFile = true;
            } else {
                if (!(videosFilesExt.indexOf(ext) >= 0)) {

                    code = responseCode.INVALID_FILE_TYPE
                }
            }
        }
        else {
            code = responseCode.INVALID_FILE_TYPE
        }

        if (code !== responseCode.SUCCESS) {
            return {
                code: code
            }
        }
        //  create file names ==============

        fileData.original = imageName;

        // for set parrallel uploads on s3 bucket

        dataToUpload = {
            path: fileData.path,
            finalUrl: config.s3BucketCredentials.s3URL + fileData.original
        };

        uploadFile(dataToUpload, function (err, result) {
            let responseObject = {};
            if (err) {
                responseObject = {
                    code: responseCode.INVALID_FILE_TYPE
                }
            } else {
                responseObject = {
                    code: responseCode.SUCCESS,
                    original: config.s3BucketCredentials.s3URL + fileData.original
                };
            }
            return resolve(responseObject)
        });
    })

};

function uploadFile(fileObj, uploadCb) {
    let fileName = Path.basename(fileObj.finalUrl);
    let stats = fs.statSync(fileObj.path);
    let fileSizeInBytes = stats["size"];

    if (fileSizeInBytes < constant.FILE_PART_SIZE) {
        async.retry((retryCb) => {
            fs.readFile(fileObj.path, (err, fileData) => {
                s3.putObject({
                    Bucket: config.s3BucketCredentials.bucket,
                    Key: fileName,
                    ACL: 'public-read',
                    //    ACL: 'public-read',
                    Body: fileData,
                    ServerSideEncryption: 'AES256',
                    ContentType: mime.lookup(fileName)
                }, retryCb);
            });
        }, uploadCb);
    } else {
        fileObj.filename = fileName;
        uploadMultipart(fileObj, uploadCb)
    }
}


function uploadMultipart(fileInfo, uploadCb) {
    let options = {
        Bucket: config.s3BucketCredentials.bucket,
        Key: fileInfo.filename,
        ACL: 'public-read',
        ContentType: mime.lookup(fileInfo.filename),
        ServerSideEncryption: 'AES256'
    };

    s3.createMultipartUpload(options, (mpErr, multipart) => {
        if (!mpErr) {
            fs.readFile(fileInfo.path, (err, fileData) => {

                let partSize = constant.FILE_PART_SIZE;
                let parts = Math.ceil(fileData.length / partSize);

                async.times(parts, (partNum, next) => {

                    let rangeStart = partNum * partSize;
                    let end = Math.min(rangeStart + partSize, fileData.length);

                    partNum++;
                    async.retry((retryCb) => {
                        s3.uploadPart({
                            Body: fileData.slice(rangeStart, end),
                            Bucket: config.s3BucketCredentials.bucket,
                            Key: fileInfo.filename,
                            PartNumber: partNum,
                            UploadId: multipart.UploadId
                        }, (err, mData) => {
                            retryCb(err, mData);
                        });
                    }, (err, data) => {
                        next(err, {ETag: data.ETag, PartNumber: partNum});
                    });

                }, (err, dataPacks) => {
                    s3.completeMultipartUpload({
                        Bucket: config.s3BucketCredentials.bucket,
                        Key: fileInfo.filename,
                        MultipartUpload: {
                            Parts: dataPacks
                        },
                        UploadId: multipart.UploadId
                    }, uploadCb);
                });
            });
        } else {
            uploadCb(mpErr);
        }
    });
}

const uploadFiles =async (fileData, imageName) => {
    return new Promise((resolve,reject) => {
        let ext;
        let responseObject=null;
        let imageFile=null;
        let isStaticFile=null;
        let code=responseCode.SUCCESS;
        let filename = fileData.name.toString();
        ext = filename.substr(filename.lastIndexOf('.'));
        let videosFilesExt = ['.3gp', '.3GP', '.mp4', '.MP4', '.avi', '.AVI'];
        let imageFilesExt = ['.jpg', '.JPG', '.jpeg', '.JPEG', '.png', '.PNG'];
        let files = ['.pdf', '.doc', '.docx', '.csv', '.xls'];


        if (ext) {
            if (imageFilesExt.indexOf(ext) >= 0) {
                imageFile = true
            } else if (files.indexOf(ext) >= 0) {
                isStaticFile = true;
            } else {
                if (!(videosFilesExt.indexOf(ext) >= 0)) {

                    code = responseCode.INVALID_FILE_TYPE
                }
            }
        }
        else {
            code = responseCode.INVALID_FILE_TYPE
        }

        if (code !== responseCode.SUCCESS) {
            return {
                code: code
            }
        }

        let uploadDir = constant.uploadDir;
        if(!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir);

        fs.readFile(fileData.path,function (err,data) {
            fs.writeFile(uploadDir + imageName, data, 'utf8',function (err,result) {
                if(err){
                    responseObject={
                        code:responseCode.SOME_INTERNAL_ERROR
                    }
                    return reject(responseObject);
                }
                // delete image file from dir once uploaded
                fs.unlink(fileData.path, function (delErr) {
                    if (delErr){
                        responseObject={
                            code:responseCode.SOME_INTERNAL_ERROR
                        }
                        return reject(responseObject)
                    }
                    responseObject={
                        code:responseCode.SUCCESS
                    }
                    return resolve(responseObject)
                });

            });
        });
    })


};

module.exports.uploadFilesOnS3WithFileName = uploadFilesOnS3WithFileName;
module.exports.uploadFiles = uploadFiles;