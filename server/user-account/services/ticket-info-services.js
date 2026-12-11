const {
    rawQueriesDao
} = require('../dao-manager')
const responseCode = require('../../utils/response-code');
const constant=require('../../utils/constants')
const utils = require('../../utils/utils');
const moment = require('moment')

const getTicketInfo = async ({userId}) => {
    let responseObject = {
        code: responseCode.SUCCESS,
        data: {},
        message: ""
    };
    try {
        let tickets=[];
        let ticketInfo = await rawQueriesDao.getTicketInfo(userId);
        for (let index in ticketInfo)
        {
             tickets.push(ticketInfo[index].tkt);
        }
       
        let gameApiResp = {}
        if(tickets.length) {
            gameApiResp = await utils.get(constant.GAME_GET_TOURNAMENT, JSON.stringify(tickets));
        }
        
        let tounamentList = gameApiResp.data && gameApiResp.data.list.length ? gameApiResp.data.list : [];

        for (let index in ticketInfo)
        { 
            ticketInfo[index].tournament= new Array();
            ticketInfo[index].isExpire = false;
            const now = moment();
            const expiryDate = moment(ticketInfo[index].expiryDate)

            if (now > expiryDate) {
                ticketInfo[index].isExpire = true;

            }
            if (tounamentList && tounamentList.length) {
                for (let nestedIndex in tounamentList)
                {
                    if (tounamentList[nestedIndex] && (ticketInfo[index].tkt).trim() == (tounamentList[nestedIndex].ticket).trim())
                    {
                        ticketInfo[index].tournament.push({tournamentName:tounamentList[nestedIndex].tournamentName,
                            configId:tounamentList[nestedIndex].configId,
                            startDate:tounamentList[nestedIndex].startDate,
                            gameVariant:tounamentList[nestedIndex].gameVariant
                        })
                    }
                }
            } 
       
        }
        responseObject.data.ticketInfo=ticketInfo
    } catch (error) {
        throw error;
    }
    return responseObject;
  }

    
module.exports = getTicketInfo;
