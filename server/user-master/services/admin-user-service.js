'use strict';
const {
    rawQueriesDao, userDao, roleAdminDao,userLoginHistoryMongoDao
} = require('../dao-manager')
const utils = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const { Op } = require('sequelize');
const constants = require('../../utils/constants');
const getUserProfile = require('./get-user-profile-services');
const config = require('./../../../bin/config')

class AdminUser {
    async getUserdetailCrm(requestObj) {
        try {
            let responseObj = utils.responseFormat();
            let userData = null;
            if ('type' in requestObj) {
                let userPanResponse = null;
                if (requestObj.type == constants.PAM_PARAM_TEXT) {
                    let headers = {
                        "content-type": "application/json",
                        "Accept": "application/json",
                        "app-key": config.POKER_KEY_KYC
                    }
                    userPanResponse = await utils.get(constants.API_KYC_USER_PAN_INFO_INTERNAL, {
                        panNumber: requestObj.value,
                        // network_id: requestObj.networkId
                    }, false, headers)
                    logger.info({ "user_pan_data crm": userPanResponse });
                    if (userPanResponse.code != responseCode.SUCCESS) {
                        responseObj.code = responseCode.USER_NOT_FOUND;
                        responseObj.data = {};
                        return responseObj;
                    }
                    // we are fetching appUserId because in KYC
                    // appUserId represents adda user id 
                    // and user id represent 3rd party id
                    userData = await rawQueriesDao.getUserId(constants.USERID_PARAM_TEXT, userPanResponse.data.appUserId);
                } else {
                    userData = await rawQueriesDao.getUserId(requestObj.type, requestObj.value);

                }

                logger.info({ get_request_detail_for_crm_type: requestObj.type, request_value: requestObj.value });
            } else {
                // get object key, get object value 
                let key = null, value = null;

                for (let [k, v] of Object.entries(requestObj)) {
                    key = k;
                    value = v;
                }

                userData = await rawQueriesDao.getUserId(key, value);
                logger.info({ get_request_detail_for_crm_type: key, request_value: value });
            }
            if (Object.keys(userData).length <= 0) {
                responseObj.code = responseCode.USER_NOT_FOUND;
                responseObj.data = {};
                return responseObj;
            }

            const profieInfo = await getUserProfile.getUserData(userData.userId);



            let [userProfileData, loyaltyPoint, userSource, userStatus, lastPurchase] = await Promise.all([
                rawQueriesDao.getUserProfileInfo(userData.userId),
                rawQueriesDao.getUserLoyaltyPoint(userData.userId),
                rawQueriesDao.getUserSource(userData.userId),
                rawQueriesDao.getLastGamePlayed(userData.userId),
                rawQueriesDao.getLastPurcahseDate(userData.userId),
            ]);
            let getSkinName = await utils.get(constants.GET_SKIN_NAME, { network_id: userProfileData.nid });
            userProfileData = userProfileData[0];
            let screenName = "";
            for (let skin of getSkinName.data) {
                console.log("skin.network_id", skin.network_id)
                if (skin.network_id == userProfileData.nid) {
                    screenName = skin.name;
                    break;
                }
            }

            let tlp = '', level = '', source = '', lastPurchaseDate = '', lastPurchaseAmt = '', LastcallDetails = 'NA', lastPlayed = '';
            if (Object.keys(userStatus).length > 0) {
                lastPlayed = userStatus.lastPlayedDate;
            }
            if (Object.keys(lastPurchase).length > 0) {
                lastPurchaseAmt = lastPurchase.amount;
                lastPurchaseDate = lastPurchase.lastPurchaseDate;
            }
            if (loyaltyPoint.length > 0) {
                tlp = loyaltyPoint[0].tlp;
                level = loyaltyPoint[0].level;
            }
            if (userSource.length > 0) {
                source = userSource[0]['name'];
            }
            /*rolling month code */
            let rafreeNameObj = {
                userId: userData.userId,
                type: 'username'
            }
            let rafHeader = {
                "content-type": "application/json",
                'Accept': 'application/json',
                shaToken: config.gameToken,
            }
            let rafreeNameData = await utils.RAFAPIRequest(constants.RAF_API_URL, rafreeNameObj, rafHeader) || {};
            console.log("rafreeName>>>>>>>>>>>>>>>>", rafreeNameData);
            //    rafreeNameData=JSON.parse(rafreeNameData);
            let refereeName = 'NA';
            let uid = userData.userId;
            if (rafreeNameData.hasOwnProperty(uid)) {
                refereeName = rafreeNameData[uid];
            }
            console.log("referee_name", refereeName);
            if (refereeName==="NA" && userSource.length > 0) {
                refereeName = userSource[0]['special_tag'];
            }
            console.log("referee_name from affiliate", refereeName);
            let rollingMonhtObj = {
                userId: userData.userId,
                type: 'rollingDate'
            }
            let rollingMonthData = await utils.RAFAPIRequest(constants.RAF_API_URL, rollingMonhtObj, rafHeader) || {};
            let rollingMonth = "NA";
            // rollingMonthData=  JSON.parse(rollingMonthData)
            console.log("rollingMonth", (rollingMonthData));
            if (rollingMonthData.hasOwnProperty(uid)) {
                rollingMonth = rollingMonthData[uid];
            }
            //end
            // internal user check start
            let isInternalUserFlag = 0;
            let internalUserData = await rawQueriesDao.isInternalUSer(userData.userName)
            if (internalUserData.length > 0) {
                isInternalUserFlag = 1;
            }
            // end
            let lastCall = {};
            if (userProfileData.mobile) {
                lastCall = await rawQueriesDao.getLastCallDetail(userProfileData.mobile);
                if (lastCall.length > 0) {
                    LastcallDetails = lastCall[0];
                }
            }
            let email = userProfileData.email;
            let maskedEmail ="";
            if(email){
                maskedEmail= email.replace(/^(.)(.*)(.@.*)$/,
                (_, a, b, c) => a + b.replace(/./g, '*') + c
            );
        }
            let maskMobileNumber = "NA";
            let maskalternateMobileNumber = "NA";
            if (userProfileData.mobile != null && userProfileData.mobile != '') {
                var mobileNumber = userProfileData.mobile.toString();
                if ('type' in requestObj) {
                    var first2 = mobileNumber.substring(0, 2);
                    var last3 = mobileNumber.substring(mobileNumber.length - 3);
                    let mask = mobileNumber.substring(2, mobileNumber.length - 3).replace(/\d/g, "*");
                    maskMobileNumber = first2 + mask + last3;
                } else {
                    maskMobileNumber = mobileNumber;
                }
            }
            if (userProfileData.alternateNumber != null && userProfileData.alternateNumber != '') {
                let alternateMobile = userProfileData.alternateNumber.toString();
                if ('type' in requestObj) {
                    var alternateMobilefirst2 = alternateMobile.substring(0, 2);
                    var alternateMobilelast3 = alternateMobile.substring(alternateMobile.length - 3);
                    let alternateMobilemask = mobileNumber.substring(2, alternateMobile.length - 3).replace(/\d/g, "*");
                    maskalternateMobileNumber = alternateMobilefirst2 + alternateMobilemask + alternateMobilelast3;
                } else {
                    maskalternateMobileNumber = alternateMobile;
                }
            }
            let goodTimeToCall = userProfileData.callFrom || '';
            goodTimeToCall = goodTimeToCall + " - " + (userProfileData.callTo || '');

            let deleteReqStatus = await rawQueriesDao.getDeleteAccountRequestStatus(userData.userId);

            let oldUsernameData = await utils.get(constants.GET_OLD_USERNAME_INFO, { userId: userData.userId });

            let old_usernames = []
            if (oldUsernameData.data.length != 0) {
                old_usernames.push(oldUsernameData.data[0])
            }
            console.log("userProfileData.nid :: ",userProfileData.nid)
            logger.info({ deleteReqStatus }, '-> getUserdetailCrm');
            let accountDeleteStatus = "NA";
            if (deleteReqStatus && deleteReqStatus.status == 'DELETE-INITIATED')
                accountDeleteStatus = 'Request Initiated';
            else if (deleteReqStatus && deleteReqStatus.status == 'DELETED')
                accountDeleteStatus = 'Deleted';

let addr = await userLoginHistoryMongoDao.findOne(
    {uid:userData.userId},
    null,
    { lean: true, sort: { login: -1 } });

    console.log("!addr.addr --- >",!addr.addr);

    if ( !addr.addr) {
        addr.addr = {
            country: "NA",
            state: "NA",
            city: "NA"
        };
        console.log("addraddraddr ",addr);
    }
console.log("addr --- >",addr);
            let respData = {
                userId: userData.userId,
                status: userData.status,
                userName: userData.userName,
                email: maskedEmail,
                lastLogin: userStatus.lastLogin,
                firstTimeDepositDate: userStatus.firstTimeDepositDate,
                firstDepositeAmount: userStatus.firstTimeDepositAmount,
                registerDate: userProfileData.registrationDate,
                fullName: profieInfo.name,
                dateOfBirth: profieInfo.dob,
                gender: profieInfo.gender,
                address: profieInfo.address,
                isEmailVerified: userProfileData.isEmailVerified,
                isMobileVerified: userProfileData.isMobileVerified,
                isAltMobileVerified: userProfileData.isAltMobileVerified,
                primaryWrongNumber: userProfileData.primaryWrongNumber,
                mobile: maskMobileNumber || '',
                alternateNumber: maskalternateMobileNumber || '',
                dnc: userProfileData.dnc || '',
                ivrStatus: userProfileData.ivrStatus || '',
                tlp: tlp,
                level: level,
                source: source || '',
                campaignName: userSource.utm_campaign || '',
                goodTimeToCall: goodTimeToCall,
                lastPlayedDate: lastPlayed || '',
                lastPurchaseDate: lastPurchaseDate || '',
                lastPurchaseAmt: lastPurchaseAmt || '',
                LastcallDetails: LastcallDetails,
                complianceTag: userProfileData.complianceTag,
                refereeName: refereeName ||'NA',
                rollingMonth: rollingMonth,
                isInternalUserFlag: isInternalUserFlag,
                accountDeleteStatus,
                old_usernames,
                
                country: addr.addr.country,
                state: addr.addr.state,
                city: addr.addr.city,
            
                screenName: screenName,
                pincode: userProfileData.pincode,
                nid:userProfileData.nid,
                ip:addr.ip
            };

            // isComplianceAdmin to be recognised by admin api
            // call admin api here role/getAdminRole(requestObj.adminId)
            let isComplianceAdmin = "no";
            let adminRoles = await utils.get(constants.GET_ADMIN_ROLES, { adminId: requestObj.adminId });
            if (adminRoles.code == 200) {
                let { data } = adminRoles
                if (data.includes("ComplianceAdmin") || data.includes("ComplianceTeam")) {
                    isComplianceAdmin = "yes";
                } else {
                    isComplianceAdmin = "no";
                }
            }

            respData["isComplianceAdmin"] = isComplianceAdmin;
            responseObj.code = responseCode.SUCCESS;
            responseObj.data = respData;
            return responseObj;
        } catch (error) {
            throw error;
        }
    }

    async getIdenticalUserName(requestObj) {
        let response = utils.responseFormat();
        try {
            console.log("requestObj", requestObj.userName);
            let userName = requestObj.userName;
            let query = {
                userName: {
                    [Op.like]: userName + '%'
                },
            };
            console.log("query====", query);
            let resp = await userDao.find({ query: query, attributes: ['userId', 'userName'] });
            console.log("resp>>>>>>>>>", resp);
            response.data = resp;
            return response;
        } catch (error) {
            console.log(error);
            throw error;
        }
    }

    async getAllIdenticalUserNames(requestObj) {
        let response = utils.responseFormat();
        const networkNames = {
            0: 'IGAMMING',
            3: 'FANTASY',
            4: 'POKER',
            5: 'RUMMY',
            6: 'Showdownstar'
        };
    
        try {
            if (requestObj.userId) {
                const userNameData = await rawQueriesDao.getUserProfileInfoByUserId(requestObj.userId);
                console.log("all userdata", userNameData)
                if (userNameData.length > 0) {
                    response.data = userNameData.map(user => ({
                        userId: user.user_id,
                        userName: `${requestObj.userId}/${networkNames[user.nid]}`,
                        networkId: user.nid,
                        networkName: networkNames[user.nid]
                    }));
                    response.code = responseCode.SUCCESS;
                } else {
                    response.code = responseCode.USER_NOT_FOUND;
                    response.data = {};
                }
            }
            if (requestObj.userName) {
                let userName = requestObj.userName;
                let query = {
                    userName: {
                        [Op.like]: userName + '%'
                    },
                };
    
                let resp = await userDao.find({ query: query, attributes: ['userId', 'userName', 'networkId'] });
                console.log("resp>>>>>>>>> all", resp);
    
                let respOldUsernames = await rawQueriesDao.getIdenticalOldUsernames(userName);
                console.log("respOldUsernames", respOldUsernames);
    
                resp.forEach(item => {
                    item.networkName = networkNames[item.networkId];
                    item.userName = `${item.userName}/${item.networkName}`;
                });
                respOldUsernames.forEach(item => {
                    item.networkName = networkNames[item.networkId];
                    item.userName = `${item.userName}/${item.networkName}`;
                });
    
                response.data = resp;
                response.data.push(...respOldUsernames);
            } 
            if (requestObj.mobileNo) {
                console.log("mobilenumber", requestObj.mobileNo)
                const userNameData = await rawQueriesDao.getUserProfileInfoByMobile(requestObj.mobileNo);
                console.log("all userdata", userNameData)
                if (userNameData.length > 0) {
                    response.data = userNameData.map(user => ({
                        userId: user.user_id,
                        userName: `${requestObj.mobileNo}/${networkNames[user.nid]}`,
                        networkId: user.nid,
                        networkName: networkNames[user.nid]
                    }));
                    response.code = responseCode.SUCCESS;
                } else {
                    response.code = responseCode.USER_NOT_FOUND;
                    response.data = {};
                }
            }
            if (requestObj.email) {
                console.log("email", requestObj.email)
                const userNameData = await rawQueriesDao.getUserProfileInfoByEmail(requestObj.email);
                console.log("all userdata", userNameData)
                if (userNameData.length > 0) {
                    response.data = userNameData.map(user => ({
                        userId: user.user_id,
                        userName: `${requestObj.email}/${networkNames[user.nid]}`,
                        networkId: user.nid,
                        networkName: networkNames[user.nid]
                    }));
                    response.code = responseCode.SUCCESS;
                } else {
                    response.code = responseCode.USER_NOT_FOUND;
                    response.data = {};
                }
            }
            if (requestObj.pan) {
                let headers = {
                    "content-type": "application/json",
                    "Accept": "application/json",
                    "gateway-key": config.GATEWAY_KEY,
                    "app-id": 1,
                    "app-key" : config.POKER_KEY_KYC
                };
                try {
                    let userPanResponse = await utils.get(constants.API_KYC_USER_PAN_SEARCH_INTERNAL, {
                        panNumber: requestObj.pan,
                    }, false, headers);
                    console.log({ "user_pan_data crm": userPanResponse.data });
                    
                    if (userPanResponse.code != responseCode.SUCCESS) {
                        response.code = responseCode.USER_NOT_FOUND;
                        response.data = {};
                        return response;
                    }
                    
                    let userDataList = userPanResponse.data;
                    
                    if (userDataList && userDataList.length > 0) {
                        response.code = responseCode.SUCCESS;
                        response.data = userDataList.map(userData => ({
                            userId: userData.appUserId,
                            userName: `${requestObj.pan}/${networkNames[userData.nid] || 'Unknown'}`,
                            networkId: userData.nid,
                            networkName: networkNames[userData.nid] || 'Unknown',
                            panNumber: userData.panNumber,
                        }));
                    } else {
                        response.code = responseCode.USER_NOT_FOUND;
                        response.data = {};
                    }
                    
                    return response;
                } catch (error) {
                    console.log(error);
                    throw error;
                }
            }
            
            
            return response;
        } catch (error) {
            console.log(error);
            throw error;
        }
    }
    
};
module.exports = new AdminUser()
