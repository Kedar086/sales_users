"use strict";
const {
  userRatingDao,
  userRatingSkipDao,
  rawQueriesDao,
} = require("../dao-manager");
const utils = require("../../utils/utils");
const responseCode = require("../../utils/response-code");
const logger = require("../../utils/logger").logger;
const path = require("path");
const constant = require("../../utils/constants");
const responseMessage = require("../../utils/response-message");
const moment = require("moment");
class UserRatingServices {
  /*
         Method to update user nps rating  and user nps status
  */
  static async userRating(reqObject) {
    let response = utils.responseFormat();
    try {
      
      let { rating, userId } = reqObject;
      let rating_action = "";
      //getting rating input from user and updating message
      if (rating >= 1 && rating <= 4) {
        response.message = responseMessage[responseCode.SAD_EMOJI];
        rating_action = "sad";
        response.data.action = rating_action;
      } else if (rating >= 5 && rating <= 7) {
        rating_action = "average";
        response.message = responseMessage[responseCode.AVERAGE_EMOJI];
        response.data.action = rating_action;
      } else if (rating >= 8 && rating <= 10) {
        rating_action = "Happy";
        response.message = responseMessage[responseCode.HAPPY_EMOJI];
        response.data.action = rating_action;
      }
      
      let dataToInsert = {
        userId: reqObject.userId,
        rating: reqObject.rating,
        source: reqObject.source,
        linuxAddedOn: moment().unix(),
        linuxModifiedOn: moment().unix(),
      };
   
     await userRatingDao.insert(dataToInsert);
     await rawQueriesDao.updateUserRating(userId);
     
    } catch (error) {
        response.code = responseCode.SOME_INTERNAL_ERROR;
        logger.error({
            err: error,
            methodName: 'userRating',
            fileName: path.basename(__filename)
        });
    }

    return response;
  }

  /*
         Method to update user nps rating skip count and user nps status
  */

  static async userRatingSkip(reqObject) {
    let response = utils.responseFormat();
    try {
      
      let { userId } = reqObject;
      let params = { query: {userId:userId}}
      let userRating = await userRatingSkipDao.find(params);
      if (userRating.length > 0) {
          let dataToUpdate = {
            userId: reqObject.userId,
            skipCount: userRating[0].skipCount + 1,
            linuxModifiedOn: moment().unix(),
          };
          await userRatingSkipDao.update({ userId }, dataToUpdate);
          if(userRating[0].skipCount+1 >= constant.MAX_RATING_SKIP_COUNT){
            await rawQueriesDao.updateUserRating(userId);
          }

      } else {
        let userSkipRating = {
          userId: reqObject.userId,
          skipCount: 1,
          linuxAddedOn: moment().unix(),
          linuxModifiedOn: moment().unix(),
        };
       await userRatingSkipDao.insert(userSkipRating); 
      }
    } catch (error) {
      response.code = responseCode.SOME_INTERNAL_ERROR;
        logger.error({
            err: error,
            methodName: 'userRatingSkip',
            fileName: path.basename(__filename)
        });
    }
    return response;
  }
}

module.exports = UserRatingServices;
