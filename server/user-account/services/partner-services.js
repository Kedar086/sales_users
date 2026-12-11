'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message');
const moment = require('moment');
const {
  customDataDao,
  partnerDao,
  partnerAccountDao,
  partnerModulePermissionDao,
  partnerModuleDao,
  rawQueriesDao
} = require('../dao-manager');
const { Op } = require('sequelize');
const { logger } = require('../../utils/logger');

const addPartnerService = async (requestObject) => {
  const responseObject = Util.responseFormat();
  try {
    const { adminId, userId, name, percentFee, percent, selectedModules } = requestObject;
    
    const partnerInfo = await partnerDao.findOne({userId: userId});
    if (partnerInfo) {
      responseObject.code = responseCode.ALREADY_PARTNERED;
      responseObject.message = responseMessage[responseCode.ALREADY_PARTNERED];
      return responseObject;
    }
    const custom_id = `partner-${userId}`;
    const customDataInfo = await customDataDao.findOne({name: custom_id});
    if (customDataInfo) {
      responseObject.code = responseCode.ALREADY_PARTNERED_FOR_APPROVAL;
      responseObject.message = responseMessage[responseCode.ALREADY_PARTNERED_FOR_APPROVAL];
      return responseObject;
    }
    const data = {linuxModifiedOn: moment().unix(),
      linuxAddedOn: moment().unix(),
      name: custom_id,
      data: JSON.stringify({
        'name': name,
        'percent': percent,
        'percent_fee': percentFee,
        'author_id': adminId,
        //'access_modules': selectedModules
      })
    };
    await customDataDao.insert(data);
    responseObject.code = responseCode.SUCCESS;
    responseObject.message = responseMessage[responseCode.PARTNER_CREATED];
  } catch (error) {
    throw error;
  }
  return responseObject;
};

const listPartnerService = async () => {
  const responseObject = Util.responseFormat();
  try {
    const customPartner = await rawQueriesDao.getCustomPartner();
    responseObject.data.list = customPartner;
    responseObject.code = responseCode.SUCCESS;
  } catch (error) {
    throw error;
  }
  return responseObject;
};

const listApprovePartnerService = async () => {
  const responseObject = Util.responseFormat();
  try {
    const params = {
      attributes: ['name', 'data'],
      query : { name : { [Op.like] : `partner-%` }}
    };
    const partnerInfo = await customDataDao.find(params);
    const partnerDetail = [];
    for (const partner of partnerInfo) {
      const userId = partner.name.split('-')[1];
      const data = JSON.parse(partner.data);
      const partnerDetailObj = {
        userId: userId,
        name: data.name,
        percent: data.percent,
        percentFee: data.percent_fee
      };
      partnerDetail.push(partnerDetailObj);
    }
    responseObject.data.list = partnerDetail;
    responseObject.code = responseCode.SUCCESS;
  } catch (error) {
    throw error;
  }
  return responseObject;
};

const   updatePartnerService = async (requestObject) => {
  const responseObject = Util.responseFormat();
  try {
    const { partnerId ,adminId, userId, name, percentFee, percent, selectedModules } = requestObject;
    // const partnerInfo = await partnerDao.findOne({user_id: userId});
    const custom_id = `partner-${userId}`;
    // if (!partnerInfo) {
      const customDataInfo = await customDataDao.findOne({name: custom_id});
      if (!customDataInfo) {
        const data = {linuxModifiedOn: moment().unix(),
          linuxAddedOn: moment().unix(),
          name: custom_id,
          data: JSON.stringify({
            'partner_id' : partnerId,
            'name': name,
            'percent': percent,
            'percent_fee': percentFee,
            'author_id': adminId,
            //'access_modules': selectedModules
          })
        };
        await customDataDao.insert(data);
        responseObject.code = responseCode.SUCCESS;
        responseObject.message = responseMessage[responseCode.PARTNER_UPDATED];
      } else {
        const data = {linuxModifiedOn: moment().unix(),
          data: JSON.stringify({
            'partner_id' : partnerId,
            'name': name,
            'percent': percent,
            'percent_fee': percentFee,
            'author_id': adminId,
            //'access_modules': selected_modules
          })
        };
        await customDataDao.update({name: custom_id}, data);
        responseObject.code = responseCode.SUCCESS;
        responseObject.message = responseMessage[responseCode.PARTNER_UPDATED];
      }
    // } else {
    //   responseObject.code = responseCode.SUCCESS;
    //   responseObject.message = `Partner already approved.`;
    // }
    return responseObject;
  } catch (error) {
    throw error;
  }
};

const approvePartnerService = async (requestObject) => {
  const responseObject = Util.responseFormat();
  try {
    logger.info(requestObject,"requestObject..")
    const { adminId, userId } = requestObject;
    var user_id = userId
    const custom_id = `partner-${user_id}`;
    const customDetail = await customDataDao.findOne({name: custom_id});
    if (!customDetail) {
      responseObject.code = responseCode.NOT_FOUND_FOR_APPROVAL;
      responseObject.message = responseMessage[responseCode.NOT_FOUND_FOR_APPROVAL];
      return responseObject;
    } else {
      const data = JSON.parse(customDetail.data);
      logger.info(data,"customDetail data....")
      if (data.partner_id) {
        const partnerId = data.partner_id;
        const partnerDetail = await partnerDao.findOne({partnerId});
        if (!partnerDetail) {
          responseObject.code = responseCode.NOT_FOUND_FOR_APPROVAL;
          responseObject.message = responseMessage[responseCode.NOT_FOUND_FOR_APPROVAL];
          return responseObject;
        } else {
          const partnerInfo = {
            name: data.name,
            percent: data.percent,
            percentFee: data.percent_fee,
            authorId: data.author_id,
            approverId: adminId,
          };
          const partnerDetailUpdate = await partnerDao.update({partnerId},partnerInfo);
          if (!partnerDetailUpdate) {
            responseObject.code = responseCode.SOME_INTERNAL_ERROR;
            responseObject.message = responseMessage[responseCode.SOME_INTERNAL_ERROR];
            return responseObject;
          }
          if (partnerDetail.access_modules) {
            if (partnerDetail.access_modules.length > 0) {
              // await partnerModulePermissionDao.delete({partnerId: partnerId});
              for (const module of partnerDetail.access_modules) {
                if (module === 2) {
                  const partnerAccount = await partnerAccountDao.findOne({partnerId: partnerId});
                  if (!partnerAccount) {
                    const partnerAccountInfo = {
                      partnerId: partnerId,
                      creditLimit: 0
                    };
                    await partnerAccountDao.insert(partnerAccountInfo);
                  }
                }
                // const moduleInfo = {
                //   partnerId: partnerId,
                //   moduleId: module
                // };
                // await partnerModulePermissionDao.insert(moduleInfo);
              }
            }
          }
            await customDataDao.delete({name: custom_id});
        }
      } else {
        const getPartner = await partnerDao.findOne({user_id: user_id});
        logger.info(getPartner,"getPartner....")
        if (getPartner) {
          responseObject.code = responseCode.PARTNER_ALREADY_APPROVED;
          responseObject.message = responseMessage[responseCode.PARTNER_ALREADY_APPROVED];
          return responseObject;
        }
        const partnerInfo = {
          userId: user_id,
          name: data.name,
          percent: data.percent,
          percentFee: data.percent_fee,
          authorId: data.author_id,
          approverId: adminId,
          addedOn: new Date()
        };
        const partner = await partnerDao.insert(partnerInfo);
        const {partnerId} = await partnerDao.findOne({userId: user_id});
        if (partner) {
          // await partnerModulePermissionDao.delete({partnerId: partnerId});
          if (data.access_modules && data.access_modules.length > 0) {
            for (const module of data.access_modules) {
              if (module === 2) {
                const partnerAccount = await partnerAccountDao.findOne({partnerId: partnerId});
                if (!partnerAccount) {
                  const partnerAccountInfo = {
                    partnerId: partnerId,
                    creditLimit: 0
                  };
                  await partnerAccountDao.insert(partnerAccountInfo);
                }
              }
              // const moduleInfo = {
              //   partnerId: partnerId,
              //   moduleId: module
              // };
              //await partnerModulePermissionDao.insert(moduleInfo);
            }
          }
          await customDataDao.delete({name: custom_id});
        
        } else {
          responseObject.code = responseCode.SOME_INTERNAL_ERROR;
          responseObject.message = responseMessage[responseCode.SOME_INTERNAL_ERROR];
        }
      }
      responseObject.code = responseCode.SUCCESS;
      responseObject.message = responseMessage[responseCode.PARTNER_APPROVED];
    }
    return responseObject;
  } catch (error) {
    throw error;
  }
};

const editPartnerService = async (requestObject) => {
  const responseObject = Util.responseFormat();
  try {
    const { customId } = requestObject;
    // const userId = customId.split('-')[1];
    const [customPartner] = await rawQueriesDao.getCustomPartnerByUserId(customId);
    console.log(customPartner) 
   // const selectedModules = await rawQueriesDao.getPartnerAllowedModule(customId)
    //console.log(selectedModules)
    //customPartner[0].selectedModules = {}
    //customPartner[0].selectedModules = selectedModules
    responseObject.data = customPartner;
    responseObject.code = responseCode.SUCCESS;
  } catch (error) {
    throw error;
  }
  return responseObject;
};

const getModuleService = async () => {
  const responseObject = Util.responseFormat();
  try {
    const params = {attributes:
        ['id','name']};
    const partnerModuleInfo = await partnerModuleDao.find(params);
    responseObject.data.list = partnerModuleInfo;
    responseObject.code = responseCode.SUCCESS;
  } catch (error) {
    throw error;
  }
  return responseObject;
};
module.exports = {addPartnerService,
  listPartnerService,
  listApprovePartnerService,
  updatePartnerService,
  approvePartnerService,
  editPartnerService,
  getModuleService};
