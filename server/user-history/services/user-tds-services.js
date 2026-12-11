'use strict';
const {rawQueriesDao,userTdsDao}=require('../dao-manager');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const Sequelize = require('sequelize');
const path = require('path');
const request = require('request');
const Op = Sequelize.Op;

const getUserTds = async (requestObject) => {
    let responseObject = Util.responseFormat();
    try {
        let date=Util.calcDateRange(requestObject.dateRange || 'all');
        let page= requestObject.page || 1;

        let query = {
            userId: requestObject.userId,
            linuxModifiedOn: {
                [Op.gte]: requestObject.startDate||Math.round(date.startDate.getTime() * 0.001)
            }
        };
        if (date.hasOwnProperty('endDate')) {
            query.linuxModifiedOn[Op.lte] = Math.round(date.endDate.getTime() * 0.001)
        }
        if (requestObject.endDate)
        {
            query.linuxModifiedOn[Op.lte] = requestObject.endDate
        }
        query.crDr = 'dr';
        let params={}
        if (!requestObject.page)
        {
         params={
             query:query,
             attributes: ['amount', 'challanNo', 'addedOn'],
             order: [
                ['addedOn', 'DESC']
            ]
         }
        }
        else
        {
         params = {
            query: query,
            attributes: ['amount', 'challanNo', 'addedOn'],
            limit: 20,
            offset: 0,
            order: [
                ['addedOn', 'DESC']
            ]
        };
        params.offset=params.limit * (page - 1);
    }
       

        const tdsData = await userTdsDao.find(params);
        responseObject.code = responseCode.SUCCESS;
        responseObject.data.tdsData = tdsData;
        return responseObject
    }catch (error) {
        // console.log("err:::::::::", error)
        throw error;
    }


};

module.exports = getUserTds;
