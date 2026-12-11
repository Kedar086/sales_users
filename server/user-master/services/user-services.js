const { userDao, rawQueriesDao, userSourceDao } = require("../dao-manager");
const Sequelize = require("sequelize");
const logger = require("../../utils/logger").logger;
const path = require("path");
const Op = Sequelize.Op;
const Utils = require("../../utils/utils");
const config = require("../../../bin/config");
const responseCode = require("../../utils/response-code");
const visitorQueue = require("../../utils/visitor-queue-rabbit");
const tokenManager = require('../../redis/token-manager');
const messagePublisher = require('../../utils/message_publisher');
const { generateTemporaryUsername } = require('../../user-account/services/user-name-change-services');


const {
  SEND_EMAIL,
  SUSPECTED_USER_EMAIL,
  API_USERNAME_UPDATE,
  API_AVTAR_UPDATE,
  DUPLICATE_USER_CHECK_LIMIT,
  DUPLICATE_USER_DEVICE_ID_CHECK_LIMIT,
  DUPLICATE_USER_BROWSER_DEVICE_ID_CHECK_LIMIT,
  API_CHECK_LIVE_USER,
} = require("../../utils/constants");
const seneca = require("../../utils/seneca");
const constants = require("../../utils/constants");
module.exports = class User {
  constructor() {}

  static async getAllState() {
    try {
      let response = Utils.responseFormat();
      response.data = await rawQueriesDao.getAllState();
      return response;
    } catch (error) {
      logger.error({
        error: error,
        methodName: "getAllState",
        fileName: path.basename(__filename),
      });
      throw error;
    }
  }

  static async getUserRedeemFullDetails({ userId }) {
    try {
      let response = Utils.responseFormat(responseCode.USER_NOT_FOUND);
      let details = await rawQueriesDao.getUserRedeemFullDetails({ userId });
      if (details) {
        response.data = details;
        response.code = responseCode.SUCCESS;
      }
      return response;
    } catch (error) {
      logger.error({
        error: error,
        methodName: "getUserRedeemFullDetails",
        fileName: path.basename(__filename),
      });
      throw error;
    }
  }

  static async getUserDetailsForCommunication({ userId }) {
    try {
      let response = Utils.responseFormat(responseCode.USER_NOT_FOUND);
      let details = await rawQueriesDao.getUserDetailsForCommunication({
        userId,
      });
      if (details) {
        response.data = details;
        response.code = responseCode.SUCCESS;
      }
      return response;
    } catch (error) {
      logger.error({
        error: error,
        methodName: "getUserDetailsForCommunication",
        fileName: path.basename(__filename),
      });
      throw error;
    }
  }

  static async getUserDetailsForUser({ userId }) {
    try {
      let response = Utils.responseFormat(responseCode.USER_NOT_FOUND);
      let details = await rawQueriesDao.getUserDetailsForUser({ userId });
      if (details) {
        let loyalityPoint = await rawQueriesDao.getUserLoyaltyPoint(userId);
        details.level = loyalityPoint.length ? loyalityPoint[0].level : '';
        response.data = details;
        response.code = responseCode.SUCCESS;
      }
      return response;
    } catch (error) {
      logger.error({
        error: error,
        methodName: "getUserDetailsForUser",
        fileName: path.basename(__filename),
      });
      throw error;
    }
  }


  static async autoUpdateUserName({userId,clientName,mobile}){
    let userName;
    try {
        logger.info({
            userId,
            mobile,
            message: "autoUpdateUserName"
        })
        userName = await generateTemporaryUsername(mobile);
        logger.info({
            userId,
            userName,
            msg:"new username"
        })

        if (userName){
            let updateResponse = await this.updateUserName({userName,userId,clientName,isFreeRoll:false,appName:'live'});
            logger.info({
              updateResponse,
              userId
            });
        }
    } catch (error) {
        logger.info({
            error,
            methodName: 'autoUpdateUserName',
            fileName: path.basename(__filename)
        }); 
    }
    return userName;
}



  static async updateUserName({
    userName,
    userId,
    appName,
    isFreeRoll,
    avtarId,
    clientName,
  }) {
    try {
		let response = Utils.responseFormat(responseCode.SUCCESS);
		let userDetails =
			(await rawQueriesDao.getSignUpCode({ userId })) || null;
		logger.info({
			userDetails,
			msg: 'updateUserName',
		});
		if (userDetails && userDetails.userName.trim() == '') {
			if (appName == 'freerollUser' && !isFreeRoll) {
				let checkUser = await Utils.get(API_CHECK_LIVE_USER, {
					user: userName,
				});

				if (checkUser && checkUser.code == 200) {
					let userData = checkUser.data || {};

					if (userData.isUserExists) {
						response.code = responseCode.USERNAME_ALREADY_EXIST;
						return response;
					}
				} else {
					response.code = responseCode.USERNAME_ALREADY_EXIST;
					return response;
				}

				let liveRegister = {
					userName,
					userId,
					isFreeRoll: true,
					appName,
					//   avtarId
				};
				let freeRollResp = await Utils.post(
					API_USERNAME_UPDATE,
					liveRegister
				);

				if (freeRollResp && freeRollResp.code != 200) {
					return freeRollResp;
				}
			}
			let checkUserName =
				(await userDao.findOne({ userName: userName })) || null;
			if (!checkUserName) {
				logger.info({
					msg: 'updateUserName checkUserName',
					userName,
				});

				await Promise.all([
					userDao.update({ userId: userId }, { userName: userName }),
					tokenManager.setUserValue({
						field: 'userName',
						value: userName,
						userId: userId,
					}),
				]);
        
				let specialTag = userDetails.specialTag;

				if (userId && avtarId) {
					 await Utils.post(API_AVTAR_UPDATE, {
						userId,
						avtarId,
					});
				}

				if (config.marketingAutomation == 2) {
					visitorQueue.push(JSON.stringify({ user_id: userId }));
				}
				this.sendDataToSeneca({ userId, specialTag });
				response.data.message = '';
				return response;
			} else {
				response.code = responseCode.USERNAME_ALREADY_EXIST;
				return response;
			}
		} else {
			response.code = responseCode.USERNAME_ALREADY_UPDATED;
			return response;
		}
	} catch (error) {
		logger.error({
			error: error,
			stack: error.stack,
			methodName: 'updateUserName',
			fileName: path.basename(__filename),
		});
		throw error;
	}
  }

  static async getAdminInfo({ userName }) {
    try {
      let query = {};
      let adminData = Utils.getUserDataType(userName);
      if (adminData.email) {
        query.email = userName;
      } else {
        query.userName = userName;
      }

      let response = Utils.responseFormat();
      response.data = await userDao.findOne(query, [
        "userName",
        "userId",
        "isAdmin",
        "email",
        "password",
        "status",
        "lastLogin",
        "network_id",
      ]);
      response.code = responseCode.SUCCESS;

      return response;
    } catch (error) {
      logger.error({
        error: error,
        methodName: "getAdminInfo",
        fileName: path.basename(__filename),
      });
      throw error;
    }
  }

  static async checkDuplicateUser({ userId, userDetails }) {
    try {
      // let {
      //   ipAddress,
      //   source,
      //   userName,
      //   mobile,
      //   clientName,
      //   deviceId
      // } = await rawQueriesDao.getUserDataForDuplicate({ userId });
   
      // if ((ipAddress == '' || ipAddress == null) && (deviceId == '' || deviceId == null)) {
      //   return false;
      // }

      //  let userByPassword = await rawQueriesDao.getUserDuplicateData({source,password});
      let { ipAddress, source, userName, mobile, deviceId } = userDetails ;
   

      let userByDeviceId = false;
      let isDuplicate = false;
      let userByIp= false;

      if (!(specialTag && specialTag != undefined && specialTag != '')){
        return false;
      }
      else if(specialTag != 'DUPLICATE_IP'){
        isDuplicate = true;
        userByIp = ipAddress && await rawQueriesDao.getUserDuplicateData({
          source,
          ipAddress,
        });
      }
      else if(specialTag != 'DUPLICATE_DEVICE'){
        isDuplicate = true;
        userByDeviceId = await rawQueriesDao.getUserDuplicateData({
          source,
          deviceId,
        });
      }
      else if(specialTag != 'DUPLICATE_PASSWORD'){
        isDuplicate = true;
      }

      // if (deviceId && clientName && (config.deviceIdSupportedClients.includes(clientName) || 
      // config.deviceIdSupportedBrowser.includes(clientName))) {
      //   userByDeviceId = await rawQueriesDao.getUserDuplicateData({
      //     source,
      //     deviceId,
      //   });
      //   console.log("userByDeviceId:  ",userByDeviceId.length);
      //   if (deviceId && clientName && config.deviceIdSupportedClients.includes(clientName) && userByDeviceId &&
      //   userByDeviceId.length >= DUPLICATE_USER_DEVICE_ID_CHECK_LIMIT) {
      //     isDuplicate = true;
      //   }

      //   if (deviceId && clientName && config.deviceIdSupportedBrowser.includes(clientName) && userByDeviceId &&
      //   userByDeviceId.length >= DUPLICATE_USER_BROWSER_DEVICE_ID_CHECK_LIMIT) {
      //     isDuplicate = true;
      //   }
      // }

      if ( isDuplicate && (userByIp||userByDeviceId)) {
        let mssg =
          "Username :-" +
          userName +
          " Suspected for account duplicate (mobile - " +
          mobile +
          ")<br/><br/>";

        if (userByIp) {
          mssg +=
            "<table border = '1' style='border-collapse:collapse;'> <tr><th>Sno.</th><th>Suspected username same IP</th><th>mobile</th></tr>";
          for (let i = 1, len = userByIp.length + 1; i < len; i++) {
            let currentUser = userByIp[i - 1];
            if (userId != currentUser.userId) {
              mssg +=
                "<tr><td>" +
                i +
                "</td><td>" +
                currentUser.userName +
                "</td><td>" +
                currentUser.mobile +
                "</td></tr>";
            }
          }

          mssg += "</table>";
        }

        if (userByDeviceId) {
          mssg +=
            "<table border = '1' style='border-collapse:collapse;'> <tr><th>Sno.</th><th>Suspected username same DEVICE ID</th><th>mobile</th></tr>";
          for (let i = 1, len = userByDeviceId.length + 1; i < len; i++) {
            let currentUser = userByDeviceId[i - 1];
            if (userId != currentUser.userId) {
              mssg +=
                "<tr><td>" +
                i +
                "</td><td>" +
                currentUser.userName +
                "</td><td>" +
                currentUser.mobile +
                "</td></tr>";
            }
          }
          mssg += "</table>";
        }
        Utils.post(SEND_EMAIL, {
          email: config.paymentAdminEmail,
          devName: SUSPECTED_USER_EMAIL,
          templateData: {
            content: mssg,
          },
        });

        // let specialTag = 'DUPLICATE_DEVICE';
        // if (userByIp && userByIp.length >= DUPLICATE_USER_CHECK_LIMIT) {
        //   specialTag = 'DUPLICATE_IP';
        // }

      //  let query = {
      //             userId: userId
      //         }
      //   userSourceDao.update(query,{specialTag: specialTag});


        return true;
      }
      return false;
    } catch (error) {
      logger.error({
        err : error,
        methodName: 'checkDuplicateUser',
        fileName: path.basename(__filename)
    });
    }
  }

  static async getUsersStatus(req) {
    let userIds = Object.values(req.userIds);
    try {
      const getUsersStatus = await userDao.find({
        query: { user_id: { [Op.in]: userIds }, status: { [Op.in]: ['active','inactive'] } },
      });
      return getUsersStatus;
    } catch (error) {
      logger.error({
        error: error,
        methodName: "getUsersStatus",
        fileName: path.basename(__filename),
      });
      throw error;
    }
  }

  //change here
  static async sendDataToSeneca(data) {
    let response = Utils.responseFormat();
    try {
      await messagePublisher.publish('updateUserName',data);
    } catch (error) {
      logger.error({
        methodName: "sendDataToSeneca",
        err: error,
        stack: error.stack,
        fileName: path.basename(__filename),
      });
    }
    return response;
  }

  static async getUsersInfo(data) {
    try {
      let response = Utils.responseForzmat();
      let userDetails = await rawQueriesDao.getUserData(data);
      if (userDetails.userId) {
          let loyalityPoint = await rawQueriesDao.getUserLoyaltyPoint(userDetails.userId)
          response.data = {
            userId : userDetails.userId,
            level : loyalityPoint.length ? loyalityPoint[0].level : '',
            userName : userDetails.userName
          }
          return response;
      } else {
        response.code=responseCode.USER_NOT_FOUND;
        return response;
      }
    } catch (error) {
      logger.error({
        error: error,
        stack: error.stack,
        methodName: "getUsersInfo",
        fileName: path.basename(__filename),
      });
      throw error;
    }
  }
};
