const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
var f = require('util').format;
const utils = require('../../utils/utils');
const config = require('../../../bin/config');
const {
    transactionHistoryDao,
    gameAccountDao
} = require('../dao-manager')
const path = require('path');
const Sequelize = require('sequelize');
const Op = Sequelize.Op;
const Gamooga = require("../../utils/gamooga");
const constants = require('../../utils/constants');

class ClaimFreerollService {

    async reloadChips(requestObj) {
        var responseObj = {
            code: responseCode.SUCCESS,
            data: {},
            message: ''
        };
        try {
            logger.info(f("reloadChips for userId:%s platform:%s",requestObj.userId,requestObj.platform));

            var d = new Date();
            d.setHours(0,0,0,0);
            var timestamp = parseInt(d.getTime() / 1000);

            var params = {
                userId: (requestObj.userId),
                transactionType : "reload",
                linuxModifiedOn : {
                    [Op.gt]: timestamp
                }
            };

            var isBot = utils.isBot(requestObj.clientIp);
            var transactions = await transactionHistoryDao.findOne(params);

            if(!isBot && transactions != null)
    	    {    	
                responseObj.code = responseCode.INFO_CHIPS_CLAIMED;
                return responseObj;
            }

            var crChips = 0;
            if(isBot)
            {
                //allowing BOTS to get a atleast 50000 chips on reload.
                var params2 = {
                    userId: (requestObj.userId),
                    chipType : config.claimChips.reloadChipType
                };
                            
                //reload Freeroll chips if poker game
                var accountChips = await gameAccountDao.findOne(params2);

                let chips =  0;
                if (accountChips != null){
                    chips = Number(accountChips.chips)
                }

                crChips = config.claimChips.max_reload_chips - chips;
                if(crChips <= 0)
                {    			
                    responseObj.code = responseCode.INFO_MAX_RELOAD_REACHED;
                    return responseObj;
                }
            }
            else
            {
                crChips = 1000 + utils.randomIntFromInterval(0,9000);
            }

            //account crediting
            var body = f("userId=%s&amount=%s",requestObj.userId,crChips);
            var result = await utils.postData(constants.API_TRANSACTION_FREEROLL,body,true);
            if(result!=null && result.code == 200)
            {
                responseObj.code = responseCode.SUCCESS;
                responseObj.message = f(constants.MSG_FREEROLL_GRANT,crChips,config.claimChips.reloadChipType);

                var data = new Gamooga(requestObj.userId,"ClaimChips",requestObj.platform);
                data.addGamoogaIntegerData("chips_added",parseInt(crChips));
                utils.sendGamoogaEvent(data);
            }
            else
            {
                responseObj.code = responseCode.SOME_INTERNAL_ERROR; 
            }
        } catch (error) {
            logger.error({
                error: error.stack,
                methodName: 'reloadChips',
                fileName: path.basename(__filename)
            });
            responseObj.code = responseCode.SOME_INTERNAL_ERROR;
        }

        return responseObj;
    }

    
}

module.exports = new ClaimFreerollService();