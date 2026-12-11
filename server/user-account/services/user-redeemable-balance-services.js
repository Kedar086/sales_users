'use strict';
const {
    rawQueriesDao,
    loyaltyDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');

const getUserRedeemableBalance = async (requestObject) => {
    let responseObject = Util.responseFormat();
    try {
        let userId = requestObject.userId;
        let userGameAccount = await rawQueriesDao.getUserGameAccount(userId);
        let userChipAccount = await rawQueriesDao.getUserChipAccount(userId);
        let userWiseBonusAmount = await rawQueriesDao.getuserWiseBonusAmount(userId);
        let data={
            'vip':0,
            'vipIb':0,
            'viptb':0,
            'redeemable':0,
            'vipLb':0,
        };
        if(userGameAccount && userGameAccount.length > 0){
        userGameAccount.forEach(elem => {
            if(elem.chipType=='VIP'){
                data['vip']=elem.chips||0;
            }else if(elem.chipType=='VIP_IB' ){
                data['vipIb']=elem.chips||0;
            }else if(elem.chipType=='VIP_TB'){
                data['viptb']=elem.chips||0;
            }else if(elem.chipType=='VIP_IB_WIN' ){
                data['vipIbWin']=elem.chips||0;
            }
            });
        }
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
        // data['redeemable']=(data['vip']-data['vipIb']-data['viptb'])||0;
        
        responseObject.code = responseCode.SUCCESS;
        responseObject.data = data;
    } catch (error) {
        throw error;
    }
    return responseObject

};

module.exports = getUserRedeemableBalance;