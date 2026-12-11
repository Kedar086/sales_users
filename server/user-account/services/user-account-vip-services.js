'use strict';
const {
    rawQueriesDao,
    loyaltyDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const constant=require('./../../utils/constants');
const config=require('./../../../bin/config')
const getUserAccountVip = async (requestObject) => {
    let responseObject = Util.responseFormat();
    try {
        let userId = requestObject.userId;
      
        let params = {
            userId: (userId),
        };
        let data={
            'vip':0,
            'ib':0,
            'vipIb':0,
            'vipLb':0,
            'vipIbWin': 0,
            // 'tbChips':0,
            // 'viptb':0,
            // 'freeroll':0,
            // 'booster':0,
            // 'crowns':0
        };
        let headers = {
            "content-type": "application/json",
            "Accept": "application/json",
            "app-key" : config.POKER_KEY_KYC,
            "admin-id": config.serverAuth.admin_id,
            "admin-key": config.serverAuth.admin_key,
            "gateway-key": config.serverAuth.gateway_key
        }
        console.log(constant.API_KYC_USER_PAN_INFO,"constant.API_KYC_USER_PAN_INFO")
        const userPanResponse = Util.get(constant.API_KYC_USER_PAN_INFO, {
            userId: parseInt(userId)
        },false,headers) 
        let [userDetails,userGameAccount,userChipAccount,userWiseBonusAmount,loyaltyDetails,panInfo] = await Promise.all([
            rawQueriesDao.getUserAccountDetail(userId),
            rawQueriesDao.getUserGameAccount(userId),
            rawQueriesDao.getUserChipAccount(userId),
            rawQueriesDao.getuserWiseBonusAmount(userId),
            loyaltyDao.findOne(params),
            
            userPanResponse
        ]);
        if(userDetails.length==0){
            responseObject.code = responseCode.USER_NOT_FOUND;
            return responseObject
        }
        data['ib']=userDetails[0]['ib']||0;
        data['tbChips']=userDetails[0]['tb']||0;
        let realChips = userDetails[0]['realChips']||0;
        let deposit = userDetails[0]['deposit']||0
        if(userGameAccount && userGameAccount.length > 0){
        userGameAccount.forEach(elem => {
            if(elem.chipType=='VIP'){
                data['vip']=elem.chips||0;
            }else if(elem.chipType=='VIP_IB'){
                data['ib']=elem.chips+data['ib']||0;
                data['vipIb']=elem.chips||0;
            }
            else if (elem.chipType === 'VIP_IB_WIN') {
                data['vipIbWin'] = elem.chips || 0;
            }
            // else if(elem.chipType=='VIP_TB'){
            //     data['tbChips']=elem.chips+data['tbChips']||0;
            //     data['viptb']=elem.chips||0;
            // }
            // else if(elem.chipType=='Freeroll'){
            //     data['freeroll']=elem.chips||0;
            // }
            // else if(elem.chipType=='PAYOFF_BONUS' || elem.chipType=='payoff_bonus'){
            //     data['booster']=elem.chips||0;
            // }
            });
        }
        data['name']=panInfo.data.panName;
        data['userName']=userDetails[0]['userName'];
        data['holdAmt']=userDetails[0]['holdAmt']||0;
        data['realChips']=realChips+deposit+(data['vip']-data['vipIb']-data['viptb'])||0;
        data['total']=data['realChips']+data['ib']+data['tbChips']; 
        // if(loyaltyDetails){
        //     data['crowns']=loyaltyDetails['crowns']||0;
        // }
        // new logic by kedar
        if(userChipAccount && userChipAccount.length > 0){
            const chipType = userChipAccount[0].chipType
            if(chipType=='HOLD_AMT'){
                data['redeemable']= (data['vip']-userChipAccount[0].chips) ||0;
                data['vip']= parseInt(userChipAccount[0].chips) ||0;
            }
        }
        if(userWiseBonusAmount && userWiseBonusAmount.length > 0){
            const chipType = userWiseBonusAmount[0].chipType
            if(chipType=='VIP_LB'){
                data['vipLb']= userWiseBonusAmount[0].chips ||0;
            }
        }
        // new logic by kedar
        responseObject.code = responseCode.SUCCESS;
        responseObject.data = data;
    } catch (error) {
        throw error;
    }
    return responseObject

};

module.exports = getUserAccountVip;