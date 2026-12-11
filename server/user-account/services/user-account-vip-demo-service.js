'use strict';
const {
    rawQueriesDao,
    loyaltyDao
} = require('../dao-manager');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const constant=require('./../../utils/constants');
const config=require('./../../../bin/config')
const moment = require('moment');
const getUserAccountVipDemo = async (requestObject) => {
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
            'tbChips':0,
            'viptb':0,
            'freeroll':0,
            'booster':0,
            'crowns':0,
            'depositAmt':0,
            'withdrawlAmt':0
        };
        let headers = {
            "content-type": "application/json",
            "Accept": "application/json",
            "app-key" : config.POKER_KEY_KYC
        }
        // let headers1 = {
        //     "content-type": "application/json",
        //     "Accept": "application/json",
        //     "token": constant.gameToken
        // }

        // const userWithdrwlAmt = Util.get(constant.JAVA_API_HOST, {
        //     userId: parseInt(userId)
        // },false,headers1)

        const userPanResponse = Util.get(constant.API_KYC_USER_PAN_INFO, {
            userId: parseInt(userId)
        },false,headers) 
        let [userDetails,userGameAccount,freerollChipstime,loyaltyDetails,panInfo] = await Promise.all([
            rawQueriesDao.getUserAccountDetail(userId),
            rawQueriesDao.getUserGameAccount(userId),
            rawQueriesDao.getUserFreerollChips(userId),
            loyaltyDao.findOne(params),
            userPanResponse,
            // userWithdrwlAmt
        ]);
        ;
           

        if(userDetails && userDetails?.length==0){
            responseObject.code = responseCode.USER_NOT_FOUND;
            return responseObject
        }
        console.log("freerollChipstime :: ",freerollChipstime)
        data['ib']=userDetails[0]['ib']||0;
        data['tbChips']=userDetails[0]['tb']||0;
        let realChips = userDetails[0]['realChips']||0;
        let deposit = userDetails[0]['deposit']||0
        data['remainingTime']=0;
        if(userGameAccount && userGameAccount.length > 0){
        userGameAccount.forEach(elem => {
            if(elem.chipType=='VIP'){
                data['vip']=elem.chips||0;
            }else if(elem.chipType=='VIP_IB'){
                data['ib']=elem.chips+data['ib']||0;
                data['vipIb']=elem.chips||0;
            }else if(elem.chipType=='VIP_TB'){
                data['tbChips']=elem.chips+data['tbChips']||0;
                data['viptb']=elem.chips||0;
            }
            else if(elem.chipType=='Freeroll'){
                data['freeroll']=elem.chips||0;
                
                if(freerollChipstime && (freerollChipstime.length == 0 || (!freerollChipstime[0].claimdate))){
                    data['remainingTime']=0;
                }
                else{
                const lastDate= freerollChipstime ? freerollChipstime[0].claimdate : 0
                let userTime = new Date(lastDate).getTime();
                userTime+=86400000;
                let now = new Date().getTime();
                let diff = new Date(userTime-now);
                let finalDate  = new Date(diff).getTime();
                finalDate/=1000;
                if(finalDate <0){
                    data['remainingTime']=0;
                }
                else{
                    data['remainingTime']=finalDate;
                }
                
            }
                
            
            }else if(elem.chipType=='PAYOFF_BONUS' || elem.chipType=='payoff_bonus'){
                data['booster']=elem.chips||0;
            }
            
            });
        }

        let realChipsCalculation = realChips+deposit+(data['vip']-data['vipIb']-data['viptb'])||0;
        data['name']=panInfo.data.panName;
        data['userName']=userDetails[0]['userName'];
        data['holdAmt']=userDetails[0]['holdAmt']||0;
        data['realChips']= realChipsCalculation > 0 ? realChipsCalculation : 0; 
        data['total']=data['realChips']+data['ib']+data['tbChips'] + data['booster'] || 0 ; 
        data['totalbonus']=data['ib']+data['tbChips']+data['booster'];

        let withdrawAmt = data['realChips'] - data['holdAmt'];
        data['withdrawlAmt']=  withdrawAmt > 0 ? withdrawAmt : 0;
        let depositAmt  = data['realChips'] - data['withdrawlAmt'];
        data['depositAmt']= depositAmt > 0 ? depositAmt : 0;
        if(loyaltyDetails){
            data['crowns']=loyaltyDetails['crowns']||0;
        }
        responseObject.code = responseCode.SUCCESS;
        responseObject.data = data;
    } catch (error) {
        throw error;
    }
    return responseObject

};

module.exports = getUserAccountVipDemo;