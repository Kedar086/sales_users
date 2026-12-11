'use strict';
const {partnerServices} = require('../services');
const Util = require('../../utils/utils');
const logger = require('../../utils/logger').logger;
const path = require('path');
const responseCode = require('../../utils/response-code');

const addPartner = async (req, res) => {
  let responseObject = {};
  try {
    const requestObject = req.body;
    const response = await partnerServices.addPartnerService(requestObject);
    responseObject = Util.response(response.code, response.data);
    return res.json(responseObject);
  } catch (error) {
    logger.error({
      err: error,
      methodName: 'addPartner',
      fileName: path.basename(__filename)
    });
    res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
  }
};

const listPartner = async (req, res) => {
  let responseObject = {};
  try {
    const response = await partnerServices.listPartnerService();
    const columns = [{
      header: 'Partner Id',
      key: 'partnerId',
      type: 'string',
      isVisible: true,
    },{
      header: 'UserName',
      key: 'name',
      type: 'string',
      isVisible: true,
    },
    {
      header: 'userId',
      key: 'userId',
      type: 'number',
      isVisible: true,
    },
    {
      header: 'Tagging',
      key: 'tagging',
      type: 'string',
      isVisible: true,
    },
    {
      header: 'Percent',
      key: 'percent',
      type: 'number',
      isVisible: true,
    },
    {
      header: 'Fees',
      key: 'percentFee',
      type: 'number',
      isVisible: true,
    },
    {
      'header': 'Edit',
      'type': 'action',
      'data': [{
        'name': 'Edit',
        'url': '/partner/getPartner',
      }],
      'isVisible': true,
    },
    ];
    response.data.columns = columns;
    responseObject = Util.response(response.code, response.data);
    return res.json(responseObject);
  } catch (error) {
    logger.error({
      err: error,
      methodName: 'listPartner',
      fileName: path.basename(__filename)
    });
    res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
  }
};

const listApprovePartner = async (req, res) => {
  let responseObject = {};
  try {
    const response = await partnerServices.listApprovePartnerService();
    const columns = [{
      header: 'UserId',
      key: 'userId',
      type: 'number',
      isVisible: true,
    }, {
      header: 'UserName',
      key: 'name',
      type: 'string',
      isVisible: true,
    },
    {
      header: 'Percent',
      key: 'percent',
      type: 'number',
      isVisible: true,
    },
    {
      header: 'Fees',
      key: 'percentFee',
      type: 'number',
      isVisible: true,
    },
    {
      'header': 'Approve',
      'type': 'action',
      'data': [{
        'name': 'Approve',
        'url': '/partner/approvePartner',
      }],
      'isVisible': true,
    },
    ];
    response.data.columns = columns;
    responseObject = Util.response(response.code, response.data);
    return res.json(responseObject);
  } catch (error) {
    logger.error({
      err: error,
      methodName: 'listPartner',
      fileName: path.basename(__filename)
    });
    res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
  }
  
};

const updatePartner = async (req, res) => {
  let responseObject = {};
  try {
    const requestObject = req.body;
    const response = await partnerServices.updatePartnerService(requestObject);
    responseObject = Util.response(response.code, response.data, response.message);
  } catch (error) {
    logger.error({
      err: error,
      methodName: 'updatePartner',
      fileName: path.basename(__filename)
    });
    res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
  }
};

const approvePartner = async (req, res) => {
  let responseObject = {};
  try {
    const requestObject = req.body;
    const response = await partnerServices.approvePartnerService(requestObject);
    responseObject = Util.response(response.code, response.data);
    return res.json(responseObject);
    responseObject = Util.response(response.code, response.data,response.message);
  } catch (error) {
    logger.error({
      err: error,
      methodName: 'approvePartner',
      fileName: path.basename(__filename)
    });
    res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
  }
};

const editPartner = async (req, res) => {
  let responseObject = {};
  try {
    const requestObject = req.body;
    const response = await partnerServices.editPartnerService(requestObject);
    responseObject = Util.response(response.code, response.data, response.message);
  } catch (error) {
    logger.error({
      err: error,
      methodName: 'editPartner',
      fileName: path.basename(__filename)
    });
    res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
  }
};

const getModule = async (req, res) => {
  let responseObject = {};
  try {
    const response = await partnerServices.getModuleService();
    responseObject = Util.response(response.code, response.data);
    return res.json(responseObject);
  } catch (error) {
    logger.error({
      err: error,
      methodName: 'getModule',
      fileName: path.basename(__filename)
    });
    res.json(Util.response(responseCode.SOME_INTERNAL_ERROR, error));
  }
};

module.exports = {addPartner,
  listPartner,
  listApprovePartner,
  updatePartner,
  approvePartner,
  editPartner,
  getModule
};

/**********************/
