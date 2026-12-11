'use strict';

const moment = require('moment');
const path = require('path');
const logger = require('../../utils/logger').logger;
const constant = require('../../utils/constants');
const { cardPlayPool,cardplayPokerPool } = require("../../utils/db-connection");

module.exports = class RawQueries {
    static async getUserProfileInfo(userId) {
        try {
            let strQuery = "SELECT up.network_id nid,u.user_id as userId,u.email,u.last_login as lastLogin,u.added_on as registrationDate,u.user_name as userName,u.screen_name as screenName,up.first_name as firstName,up.last_name as lastName , " +
            "up.gender,up.mobile,up.alternate_number as alternateNumber,up.primary_wrong_number as primaryWrongNumber, up.preferred_number as preferredNumber, " +
            "up.date_of_birth as dateOfBirth,up.call_from as callFrom,up.call_to as callTo,up.is_email_verified as isEmailVerified, IFNULL(up.isapproved_PAN,0) isapprovedPan," +
            "up.is_mobile_verified as isMobileVerified,IFNULL(up.is_alt_mobile_verified,0) as isAltMobileVerified,up.is_dnc as dnc,up.ivr_status ivrStatus,up.compliance_tag as complianceTag," +
            "ua.address ,ua.city,IFNULL(ua.pincode,0) pincode,IFNULL(ua.state_id,0) as stateId, us.state_name stateName," +
            "ua.country,ubi.PAN as pan from cp_user as u " +
            "LEFT JOIN cp_user_profile up on u.user_id = up.user_id " +
            "LEFT JOIN cp_user_address as ua on u.user_id = ua.user_id " +
            "LEFT JOIN cp_user_banking_information as ubi on u.user_id = ubi.user_id " +
            "LEFT JOIN cp_state us ON us.state_id = ua.state_id " +
            "where u.user_id = $userId LIMIT 1";
            // let strQuery = "SELECT u.user_id as userId,u.email,u.user_name as userName,up.first_name as firstName,up.last_name as lastName , " +
            // "up.gender,up.mobile, " +
            // "up.date_of_birth as dateOfBirth," +
            // "ua.address ,ua.city,IFNULL(ua.pincode,0) pincode,IFNULL(ua.state_id,0) as stateId, us.state_name stateName," +
            // "ua.country,ubi.PAN as pan, up.username_change_count as usernameChangeCount from cp_user as u " +
            // "LEFT JOIN cp_user_profile up on u.user_id = up.user_id " +
            // "LEFT JOIN cp_user_address as ua on u.user_id = ua.user_id " +
            // "LEFT JOIN cp_user_banking_information as ubi on u.user_id = ubi.user_id " +
            // "LEFT JOIN cp_state us ON us.state_id = ua.state_id " +
            // "where u.user_id = $userId LIMIT 1";


            let userInfo = await cardPlayPool.query(strQuery, { bind: { userId } });
            return userInfo[0];
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getUserProfileInfo',
                fileName: path.basename(__filename)
            });
            throw error
        }
    }

    /////////////mobile number////
    static async getUserProfileInfoByMobile(mobileNumber) {
        try {
            let strQuery = "SELECT up.network_id nid, u.user_id, u.user_name as userName, up.mobile " +
            "FROM cp_user_profile AS up " +
            "LEFT JOIN cp_user AS u ON u.user_id = up.user_id " +
            "WHERE up.mobile = $mobileNumber";            
    
            let userInfo = await cardPlayPool.query(strQuery, { bind: { mobileNumber } });
            return userInfo[0];
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getUserProfileInfoByMobile',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }
    /////////////user Id////
     static async getUserProfileInfoByUserId(userId) {
        try {
            let strQuery = "SELECT up.network_id nid, u.user_id, u.user_name as userName, up.mobile " +
            "FROM cp_user_profile AS up " +
            "LEFT JOIN cp_user AS u ON u.user_id = up.user_id " +
            "WHERE up.user_id = $userId";            
    
            let userInfo = await cardPlayPool.query(strQuery, { bind: { userId } });
            return userInfo[0];
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getUserProfileInfoByMobile',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }
///////////email
    static async getUserProfileInfoByEmail(email) {
        try {
            let strQuery = "SELECT up.network_id nid, u.user_id, u.user_name as userName, u.email " +
            "FROM cp_user_profile AS up " +
            "LEFT JOIN cp_user AS u ON u.user_id = up.user_id " +
            "WHERE u.email = $email";            
    
            let userInfo = await cardPlayPool.query(strQuery, { bind: { email } });
            return userInfo[0];
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getUserProfileInfoByMobile',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }
////////////
static async getUserProfileInfoBypanNumber(panNumber) {
    try {
        let strQuery = "SELECT up.network_id AS nid, u.user_id, u.user_name AS userName, ubi.PAN AS panNumber FROM cp_user_profile AS up LEFT JOIN cp_user AS u ON u.user_id = up.user_id LEFT JOIN cp_user_banking_information AS ubi ON u.user_id = ubi.user_id WHERE ubi.PAN = $panNumber;";            

        let userInfo = await cardPlayPool.query(strQuery, { bind: { panNumber } });
        return userInfo[0];
    } catch (error) {
        logger.error({
            err: error,
            methodName: 'getUserProfileInfoBypanNumber',
            fileName: path.basename(__filename)
        });
        throw error;
    }
}
    
    static async getUserProfileInfoNew(userId) {
        try {
            let strQuery = "SELECT u.screen_name, u.email,u.added_on as registrationDate,u.user_name as userName, up.gender, " +
            "up.mobile,up.alternate_number as alternateNumber, up.preferred_number as preferredNumber, " +
            "up.call_from as callFrom,up.call_to as callTo,up.is_email_verified as isEmailVerified," +
            "up.is_mobile_verified as isMobileVerified,IFNULL(up.is_alt_mobile_verified,0) as isAltMobileVerified,up.is_dnc as dnc,up.ivr_status ivrStatus,up.compliance_tag as complianceTag, s.name AS sourceName " +
            "from cp_user as u LEFT JOIN cp_user_profile up on u.user_id = up.user_id " +
            "LEFT JOIN cp_source s ON u.user_id = s.user_id " +
            "where u.user_id = $userId LIMIT 1";

            let userInfo = await cardPlayPool.query(strQuery, { bind: { userId } });
            return userInfo[0];
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getUserProfileInfoNew',
                fileName: path.basename(__filename)
            });
            throw error
        }
    }

    static async getAllState() {
        try {
            let query = `SELECT state_id as stateId, state_name as stateName FROM cp_state WHERE state_name != 'SIKKIM'`;
            let [result, fields] = await cardPlayPool.query(query);
            return result;
        } catch (error) {
            throw error;
        }
    }

    static async getUserRedeemFullDetails({
        userId
    }) {
        try {
            let query = `SELECT a.first_name firstName, a.last_name lastName,f.email,f.user_name userName,
            a.mobile,a.is_mobile_verified isMobileVerified, 
            a.is_email_verified isEmailVerified, IFNULL(a.isapproved_PAN,0) isapprovedPan , 
            b.address, b.pincode, b.city, IFNULL(b.state_id,0) stateId, 
            c.PAN,
            IFNULL(d.weekly_redeem_limit,0) as dailyRedeemLimit, IFNULL(d.monthly_redeem_limit,0) as monthlyRedeemLimit, 
            IFNULL(d.permanent_PAN_bypass,0) as permanentPanByPass, IFNULL(d.onetime_PAN_bypass,0) as onetimePanByPass, 
            IFNULL(d.used_PAN_bypass,0) as usedPanByPass,e.state_name stateName
            FROM cp_user_profile a 
            LEFT JOIN cp_user_address b ON a.user_id = b.user_id 
            LEFT JOIN cp_user_banking_information c ON a.user_id = c.user_id 
            LEFT JOIN cp_user_buychips_limit d ON d.user_id = a.user_id
            LEFT JOIN cp_state e ON e.state_id = b.state_id
            LEFT JOIN cp_user f ON a.user_id = f.user_id 
            WHERE a.user_id = $userId LIMIT 1`;
            let [doc, fields] = await cardPlayPool.query(query, {
                bind: { userId }
            });
            return doc[0];
        } catch (error) {
            throw error;
        }
    }

    static async getUserDetailsForCommunication({
        userId
    }) {
        try {
            let query = "SELECT a.email,a.user_name userName,b.mobile,b.network_id networkId " +
                "FROM cp_user a  " +
                "LEFT JOIN cp_user_profile b ON a.user_id = b.user_id " +
                "WHERE a.user_id = $userId LIMIT 1";
            let [doc, fields] = await cardPlayPool.query(query, {
                bind: { userId }
            });
            return doc[0];
        } catch (error) {
            throw error;
        }
    }

    static async getUserDetailsForUser({
        userId
    }) {
        try {
            // let query = "SELECT a.email, c.mobile, c.first_name firstName, c.last_name lastName, user_name userName, real_chips realChips, promo_chips promoChips, deposite,c.is_mobile_verified isMobileVerified, c.is_email_verified isEmailVerified, s.name as sourceName, IFNULL(ga.chips,0) AS vipChips, IFNULL(gacc.chips,0) AS tbChips " +
            // "FROM  `cp_user` a INNER JOIN cp_user_account b inner join cp_user_profile c on a.user_id = b.user_id and a.user_id = c.user_id left join cp_source s on a.user_id = s.user_id  left join `cp_game_accounts` ga on a.user_id = ga.user_id and ga.chip_type='vip' left join `cp_game_accounts` gacc on a.user_id = gacc.user_id and gacc.chip_type='tb'" +
            // "WHERE a.user_id =$userId LIMIT 1";;
            let query = "SELECT a.email, c.mobile, c.first_name firstName, c.last_name lastName, user_name userName, real_chips realChips, promo_chips promoChips,tb_chips tbChips, deposite,c.is_mobile_verified isMobileVerified, c.is_email_verified isEmailVerified, s.name as sourceName, IFNULL(ga.chips,0) AS vipChips " +
            "FROM  `cp_user` a INNER JOIN cp_user_account b inner join cp_user_profile c on a.user_id = b.user_id and a.user_id = c.user_id left join cp_source s on a.user_id = s.user_id  left join `cp_game_accounts` ga on a.user_id = ga.user_id and chip_type='vip'" +
            "WHERE a.user_id =$userId LIMIT 1";
            let [doc, fields] = await cardPlayPool.query(query, {
                bind: { userId }
            });
            return doc[0];
        } catch (error) {
            throw error;
        }
    }

  


    static async checkUserData({mobile}) {
        try {
            let query = "SELECT user_id userId, network_id nid , status FROM cp_user WHERE cp_user.user_id ="+
            "(SELECT user_id FROM cp_user_profile WHERE cp_user_profile.mobile =$mobile OR cp_user_profile.alternate_number=$mobile LIMIT 1) ";

            let [result, fields] = await cardPlayPool.query(query, {
                bind: { mobile }
            });
            return result[0];
        } catch (error) {
            throw error;
        }
    }


    static async getUserId(searchType,searchValue,nid) {

        try {
            let query = `SELECT usr.user_id userId,usr.user_name userName,usr.status status,usr.last_login lastLogin FROM cp_user usr`;
            let bindObj = {};
            if (searchType == constant.EMAIL_PARAM_TEXT) {
                query += ' where usr.email = $email';
                bindObj.email = searchValue;
            } else if(searchType == constant.USERNAME_PARAM_TEXT){
                query += ' where usr.user_name = $userName';
                bindObj.userName = searchValue;
            } else if(searchType == constant.USERID_PARAM_TEXT){
                query += ' where usr.user_id = $userId';
                bindObj.userId = searchValue;
            } else if(searchType == constant.MOBILE_P_PARAM_TEXT){
                query += ' INNER JOIN cp_user_profile prof ON usr.user_id=prof.user_id WHERE prof.mobile=$mobile ';
                bindObj.mobile = searchValue;
            } else if(searchType == constant.MOBILE_A_PARAM_TEXT){
                query += ' INNER JOIN cp_user_profile prof ON usr.user_id=prof.user_id WHERE prof.alternate_number=$alMobile ';
                bindObj.alMobile = searchValue;
            } 
            // else if(searchType == constant.PAM_PARAM_TEXT){
            //     query += ' INNER JOIN cp_user_banking_information banking ON usr.user_id=banking.user_id WHERE banking.pan=$pan ';
            //     bindObj.pan = searchValue;
            // } 
            if(nid === 0 || nid){
                query += ` AND usr.network_id = ${nid}`
            }
            let [result, fields] = await cardPlayPool.query(query, {
                bind: bindObj
            });
            return result[0] || {};
        } catch (error) {
            throw error;
        }
    }

    static async getUserData(reqObj) {
        try {
            let query = `SELECT prof.network_id nid ,usr.user_id userId,user_name userName,email,mobile,alternate_number altNumber,password,is_admin isAdmin,activation_code activationCode,usr.modified_on modifiedOn,attempt,lastFailedAttempt ,status, gender, is_email_verified isEmailVerified, is_mobile_verified isMobileVerified, is_alt_mobile_verified isAltMobileVerified, hasTempPass FROM cp_user usr INNER JOIN cp_user_profile prof 
                         ON usr.user_id = prof.user_id where `;
            let bindObj = {};
            if (reqObj.email) {
                query += 'usr.email = $email';
                bindObj.email = reqObj.email;
            } else if (reqObj.mobile) {
                query += '(prof.mobile = $mobile or prof.alternate_number = $mobile)';
                // query += '(prof.mobile = $mobile)';
                bindObj.mobile = reqObj.mobile;
            } else if (reqObj.userId) {
                query += 'usr.user_id = $userId';
                bindObj.userId = reqObj.userId;
            } else {
                if( reqObj.password){
                    query += `usr.password = $password AND `;
                    bindObj.password = reqObj.password;
                }
                query += 'usr.user_name = $userName ';
                bindObj.userName = reqObj.userName;
            }

            if(reqObj.hasOwnProperty('nid')) { 
                query += ' AND prof.network_id = $nid';
                bindObj.nid = reqObj.nid;
            }

            logger.info({
                query,
                message:"getUserDataQuery"
            })
            // query += "  COLLATE utf8_bin"
            let [result, fields] = await cardPlayPool.query(query, {
                bind: bindObj
            });
            return result[0] || {};
        } catch (error) {
            throw error;
        }
    }


    static async getRocketUser(mobile) {
        try {
            let query = `SELECT user_id as userId, flag FROM cp_rocket_db WHERE mobile = $mobile`;
            let [result, fields] = await cardPlayPool.query(query, {
                bind: { mobile }
            });
            return result[0];
        } catch (error) {
            throw error;
        }
    }

    static async usedMobile({ mobile, startDate }) {
        try {
            let query = `SELECT id FROM cp_used_mobiles WHERE mobile_no = $mobile and modified_on >= $startDate`;
            let [result, fields] = await cardPlayPool.query(query, {
                bind: { mobile, startDate }
            });
            return result[0];
        } catch (error) {
            throw error;
        }
    }

    static async markRocketUserUsed(mobile) {
        try {
            let query = `UPDATE cp_rocket_db SET flag = 1 where mobile_no = $mobile`;
            let [result, fields] = await cardPlayPool.query(query, {
                bind: { mobile }
            });
            return result;
        } catch (error) {
            throw error;
        }
    }

    static async updateRocketUserId({ mobile, userId }) {
        try {
            let query = `UPDATE cp_rocket_db SET userId = $userId where mobile_no = $mobile`;
            let [result, fields] = await cardPlayPool.query(query, {
                bind: { mobile, userId }
            });
            return result;
        } catch (error) {
            throw error;
        }
    }


    static async getTempMobileDetails(mobile, userId, alternate = false) {
        try {
            let query = '';

            let bind = {
                mobile,
                alternate
            }

            if (userId) {
                query = `SELECT mobile, verified, transaction_token as transactionToken, modified FROM cp_mobile_verification_pages where mobile = $mobile and alternate = $alternate and user_id = $userId LIMIT 1`;
                bind.userId = userId;
            } else {
                query = `SELECT mobile, verified, transaction_token as transactionToken, modified FROM cp_mobile_verification_pages where mobile = $mobile and alternate = $alternate LIMIT 1`;
            }

            let [result, fields] = await cardPlayPool.query(query, {
                bind: bind
            });
            return result[0] || { mobile, verified: 0, code: 0, modified: 0 };
        } catch (error) {
            throw error;
        }
    }

    static async setTempMobileDetails({ mobile, verified, source, code, userId, alternate = false }) {
        try {

            let query = `SELECT id, mobile, verified FROM cp_mobile_verification_pages where mobile = $mobile LIMIT 1`;
            let [result] = await cardPlayPool.query(query, {
                bind: { mobile }
            });

            if (result.length) {
                let { id } = result[0];
                let bind1 = { id, verified, code, alternate }
                if (userId) {
                    query = `update  cp_mobile_verification_pages SET transaction_token = $code, verified = $verified,alternate =$alternate,user_id = $userId WHERE id = $id`;
                    bind1.userId = userId
                } else {
                    query = `update  cp_mobile_verification_pages SET transaction_token = $code, verified = $verified, alternate =$alternate WHERE id = $id`;
                }
               
                let [result2] = await cardPlayPool.query(query, {
                    bind: bind1
                });
                return result2;
            }

            let bind = { mobile, verified, source, code, alternate }
            if (userId) {
                query = `INSERT INTO cp_mobile_verification_pages (user_id, mobile,alternate, page, verified, transaction_token, created) values ($userId, $mobile,$alternate, $source, $verified , $code, CURRENT_TIMESTAMP);`;
                bind.userId = userId
            } else {
                query = `INSERT INTO cp_mobile_verification_pages (mobile, alternate, page, verified, transaction_token, created) values ($mobile, $alternate, $source, $verified , $code, CURRENT_TIMESTAMP);`;

            }

            let [result1] = await cardPlayPool.query(query, {
                bind: bind
            });
            return result1;
        } catch (error) {
            throw error;
        }
    }

    static async getWebsiteConfig(name) {
        try {
            let query = `SELECT config_data as configData FROM cp_website_configuration where config_name = $name LIMIT 1`;
            let [result, fields] = await cardPlayPool.query(query, {
                bind: { name }
            });
            return (result && result.length) ? result[0].configData : '';
        } catch (error) {
            throw error;
        }
    }

    static async getAvailableAgent({ campaignId, activeAgent }) {
        try {
            //let query = `SELECT user_id as userId, (SELECT count(id) FROM cp_assignuser_toagent where campaign_id = :campaignId and agent_id = u.user_id and followup_status = 'new') as cnt  FROM cp_user u  WHERE user_id in (:activeAgent) order by cnt ASC`;
            let query = `SELECT count(*) as totalcall,agent_id as userId from cp_assignuser_toagent where campaign_id = :campaignId and followup_status = 'new' and agent_id in (:activeAgent) GROUP BY agent_id ORDER by totalcall ASC`;
            let [result, fields] = await cardPlayPool.query(query, {
                replacements: { campaignId, activeAgent }
            });
            if (result && result.length) {
                let agentIds = result.map((elem)=>{return elem.userId});
                for(let itr=0;itr<activeAgent.length;itr++){
                    let id=parseInt(activeAgent[itr]);
                    if(!agentIds.includes(id)){
                        return id;
                    }
                }
                return result[0].userId;
            }
            return activeAgent[0];
        } catch (error) {
            throw error;
        }
    }

    static async assignAgentToUser({ campaignId, userId, agentId }) {
        try {
            let query = `INSERT INTO  cp_assignuser_toagent (agent_id, user_id, campaign_id, followup_status, added_on, linux_added_on, linux_distributed_on, linux_modified_on) VALUES ($agentId, $userId, $campaignId, 'new', NOW(), UNIX_TIMESTAMP(), UNIX_TIMESTAMP(), UNIX_TIMESTAMP()) `;
            let [result, fields] = await cardPlayPool.query(query, {
                bind: { campaignId, userId, agentId }
            });
            return result;
        } catch (error) {
            throw error;
        }
    }

    static async userPorpertyUpdate({ userId }) {
        try {
            let query = `SELECT user_id FROM cp_user_property WHERE user_id = $userId limit 1`;
            let [result] = await cardPlayPool.query(query, {
                bind: { userId }
            });
            if (result.length) {
                return false;
            }

            query = `INSERT INTO cp_user_property (user_id) VALUES ($userId)`;
            let [result1] = await cardPlayPool.query(query, {
                bind: { userId }
            });

            return result1;
        } catch (error) {
            throw error;
        }
    }

    static async getSignUpCode({
                                           userId
                                       }) {
        try {
            let query = "SELECT a.user_id  userId,user_name userName, b.signup_code bonusCode, s.name AS SOURCE, s.special_Tag AS specialTag, "+
            "a.ip_address AS ipAddress, a.device_id AS deviceId, c.mobile FROM `cp_user` a "+
            "INNER JOIN cp_source s ON  s.user_id=a.user_id "+
            "LEFT JOIN cp_utm_parameters b ON a.user_id = b.user_id "+
            "INNER JOIN cp_user_profile c ON a.user_id = c.user_id WHERE a.user_id =$userId LIMIT 1";
            let [doc, fields] = await cardPlayPool.query(query, {
                bind: { userId }
            });
            return doc[0];
        } catch (error) {
            throw error;
        }
    }

    static async insertIntoUserAccount(params,options={}) {
        try {
            let query = `INSERT INTO cp_user_account (user_id,deposite,real_chips,real_chips_in_play, dummy_chips, dummy_chips_in_play,promo_chips,promo_chips_awarded,refer_friend_awarded,tb_chips) 
            values ($userId ,0,0,0,0,0,0,0,0,0);`;
            let [result1] = await cardPlayPool.query(query, {
                bind: { userId:params.userId },
                transaction: options.transaction
            });
            return result1;
        } catch (error) {
            throw error;
        }
    }
    static async getUserBlockData(userId){
        try{
            let query="Select * from cp_user_block where user_id = $userId order by id desc limit 1 ";
            let [data, fields] = await cardPlayPool.query(query, {
                bind: { userId }
            });
            return data[0];
        } catch (error) {
            throw error;
        }
    }
    static async getUserDuplicateData({password = '',ipAddress=  '',deviceId = ''}){
        try{
            let query="SELECT user_name as userName, a.user_id as userId, a.device_id as deviceId FROM `cp_user` a " +
                "INNER JOIN cp_source b ON a.user_id = b.user_id " +
                "INNER JOIN cp_user_profile c ON a.user_id = c.user_id " +
                "WHERE is_mobile_verified = 1 ";

            let bindObj = {};
            if (password !== '') {
                query += ' and a.linux_added_on >= $date AND password =  $password ';
                bindObj.password = password;
                bindObj.date = Math.round(new Date().getTime() * 0.001 - 48*60*60);
            } else if (ipAddress !== '') {
                query += ' and a.linux_added_on >= $date AND ip_address = $ipAddress';                
                bindObj.ipAddress = ipAddress;
                let date = new Date();
                bindObj.date = Math.round(date.setMonth(date.getMonth() - 3) * 0.001);
            } else if(deviceId !== '') {
                query += ' AND a.linux_added_on >= $date AND device_id = $deviceId';                
                bindObj.deviceId = deviceId;
                let date = new Date();                
                bindObj.date = Math.round(date.setMonth(date.getMonth() - 3) * 0.001);
            }
            let [data, fields] = await cardPlayPool.query(query, {
                bind: bindObj
            });
            return data;
        } catch (error) {
            throw error;
        }
    }

    static async getUserDataForDuplicate({userId}){
        try{
            let query="SELECT user_name as userName,password,ip_address ipAddress, a.device_id as deviceId, a.user_id as userId, b.client_name as clientName, mobile, name source FROM `cp_user` a " +
                "INNER JOIN cp_source b ON a.user_id = b.user_id " +
                "INNER JOIN cp_user_profile c ON a.user_id = c.user_id " +
                "WHERE a.user_id =  $userId ";
            let [data, fields] = await cardPlayPool.query(query, {
                bind: {userId}
            });
            
            return data[0] || {};
        } catch (error) {
            throw error;
        }  
    }

    static async getNumberOfApprovedTransactionsForUser(userId) {
        try {
            let param = {
                userId : userId
            }
            let query = "SELECT total_purchase_count, total_purchase_amount , nps_status FROM cp_user_status WHERE user_id = :userId";
            let [result, fields] = await cardPlayPool.query(query, {replacements: param});
            return result;
        } catch(error) {
            throw error;
        }
    }
    

    static async getTempEmailDetails(email, userId) {
        try {
            let query= '';
            let bind = {
                email
            }

            if(userId){
                query = `SELECT email,user_id, verified, transaction_token as transactionToken, modified FROM cp_email_verification_pages where email = $email and user_id = $userId LIMIT 1`;
                bind.userId = userId;
            } else {
                query = `SELECT email, verified, transaction_token as transactionToken, modified FROM cp_email_verification_pages where email = $email LIMIT 1`;
            
            }

            let [result, fields] = await cardPlayPool.query(query, {
                bind
            });

            return result[0] || { email, verified: 0, code: 0, modified: 0 };
        } catch (error) {           
            throw error;
        }
    }

   
    static async setTempEmailDetails({ email, verified, source, code, userId}) {
        try {
            let query = `SELECT id, email, verified FROM cp_email_verification_pages where email = $email LIMIT 1`;
            let [result] = await cardPlayPool.query(query, {
                bind: { email }
            });

            if (result.length) {
                let { id } = result[0];
                let bind1  = { id, verified, code, email }
                if (userId) {
                    query = `update  cp_email_verification_pages SET transaction_token = $code, verified = $verified,user_id = $userId  WHERE id = $id `;
                    bind1.userId = userId  
                } else {
                    query = `update  cp_email_verification_pages SET transaction_token = $code, verified = $verified  WHERE id = $id`;
                }
               
                let [result2] = await cardPlayPool.query(query, {
                    bind: bind1
                });

                return result2;
            }
            
            let bind = { email, verified, source, code }
            if (userId) {
                query = `INSERT INTO cp_email_verification_pages (user_id, email, page, verified, transaction_token, created) values ($userId, $email, $source, $verified , $code, CURRENT_TIMESTAMP);`;
                bind.userId = userId
            } else {
                query = `INSERT INTO cp_email_verification_pages (email, page, verified, transaction_token, created) values ($email, $source, $verified , $code, CURRENT_TIMESTAMP);`;
            }
            
            let [result1] = await cardPlayPool.query(query, {
                bind: bind
            });
            return result1;
        } catch (error) {
            throw error;
        }
    }

    static async checkUserIdExists(params)
    {
        try{
        let param = params.user;
        let query = `SELECT cu.user_id as userId, cu.user_name as userName,
        cfu.user_id as freerollUser
        FROM
        cp_user cu
        LEFT JOIN cp_freeroll_users cfu on cfu.user_id = cu.user_id
        WHERE cu.email = :param  OR cu.user_name = :param`;
        let result = await cardPlayPool.query(query,
             {  replacements: {param} });
        return result[0]; 
        }catch(error)
        { 
            throw error;
        }      
    }

    static async checkUserMobileExists(params)
    {   
        try{
            let param = params.user;
            let query = `SELECT cu.user_id as userId, cu.user_name as userName,
            cfu.user_id as freerollUser
            FROM
            cp_user_profile cup 
            INNER JOIN  cp_user cu on cu.user_id = cup.user_id
            LEFT JOIN cp_freeroll_users cfu on cfu.user_id = cu.user_id
            WHERE cup.mobile = :param or cup.alternate_number = :param `;

            let result = await cardPlayPool.query(query,
                 {  replacements: {param} });
            return result[0]; 
            }catch(error)
            { 
                throw error;
            }      

    }

    static async getUsersStatus(req)
    {
        console.log("Here========");
        console.log(req);
        try {
            let param = req.userIds;
            console.log(param);
            let query = `SELECT user_id, status FROM cp_user WHERE user_id IN (:param)`;
            let result = await cardPlayPool.query(query, {
                replacements: {param}
            });
            console.log(query);
            console.log(result);
            if (result && result.length) {
                return result[0];
            }
            return result;
        } catch (error) {
            throw error;
        }
    }
    static async getUserLoyaltyPoint(userId){
        try {
          let strQuerry="SELECT ly.total_loyalty_points tlp,ly.current_loyalty_points clp,level.level as level FROM cp_loyalty as ly INNER JOIN cp_user_level as level ON ly.level_id = level.id AND ly.user_id=$userId";  
          let data = await cardplayPokerPool.query(strQuerry,{
            bind:{
              userId:userId 
            }
        });
        return data[0];
        } catch (error) {
          throw error;  
        }
    }
    static async getUserSource(userId){
        try {
          let strQuerry='SELECT * FROM `cp_source` WHERE user_id=$userId'  
          let data = await cardPlayPool.query(strQuerry,{
              bind:{
                userId:userId 
              }
          });
          return data[0];
        } catch (error) {
          throw error; 
        }
    }
    static async getLastGamePlayed(userId){
        try {
            let strQuery = 'SELECT last_game_play_date as lastPlayedDate, last_login_date as lastLogin, first_purchase_date as firstTimeDepositDate, first_purchase_amount as firstTimeDepositAmount FROM `cp_user_status` WHERE `user_id`= $userId';
            let [result] = await cardPlayPool.query(strQuery, {
                bind:{userId:userId}
            })
            return result[0] || {};   
        } catch (error) {
            throw error; 
        }
    }
     // this will update nps_status when user skip max_limit count or user given rating
    static async updateUserRating(userId){
        try {
            let strQuery = `UPDATE cp_user_status  SET nps_status='0' WHERE user_id= $userId`;
            let [result] = await cardPlayPool.query(strQuery, {
                bind:{userId:userId}
            })
            return result || {};   
        } catch (error) {
            throw error; 
        }
    }
    static async getLastPurcahseDate(userId){
        try {
            let strQuery = "SELECT added_on as lastPurchaseDate, amount FROM `cp_purchase_transaction_history` WHERE `user_id` = $userId and status='approved' and chip_type = 'real' order by id desc limit 1";
            let [result] = await cardPlayPool.query(strQuery, {
                bind:{userId:userId}
            })
            return result[0] || {};   
        } catch (error) {
            throw error; 
        }
    }
    static async getLastCallDetail(mobile){
        try {
            let strQuery = "SELECT agent_id as agentId ,creation_date as creationDate ,location FROM `cp_ozonetel_call_log` WHERE `caller_id` LIKE $mobile ORDER BY end_time DESC LIMIT 1";
            let result = await cardPlayPool.query(strQuery, {
                bind:{mobile:mobile}
            });
            return result[0];   
        } catch (error) {
            throw error;
        }
    }
    static async isInternalUSer(username){
        try {
            let strQuery = "SELECT * from cp_office_user_game_play where user_name=$username";
            let result = await cardPlayPool.query(strQuery, {
                bind:{username:username}
            });
            return result[0];   
        } catch (error) {
            throw error;
        }
    }

    static async fetchOzonetelUser(agentId){
        try {
            let strQuery = "SELECT * FROM `cp_agent_details` where agent_id = $agentId limit 1";
            let result = await cardPlayPool.query(strQuery, {
                bind:{agentId}
            });
            return result[0][0] || {};   
        } catch (error) {
            throw error;
        }
    }

    static async fetchMobileVerifiedUser(mobile){
        try {
            let strQuery = "SELECT user_name ,mobile,alternate_number altNumber,is_mobile_verified isMobileVerified,is_alt_mobile_verified isAltMobileVerified,  u.user_id FROM cp_user u JOIN cp_user_profile p ON p.user_id = u.user_id WHERE `mobile` = $mobile OR `alternate_number` = $mobile LIMIT 1";
            let result = await cardPlayPool.query(strQuery, {
                bind:{mobile}
            });
            return result[0][0] || {};   
        } catch (error) {
            throw error;
        }
    }

    static async checkNetworkUser(params)
    {
        try {
            let query = `SELECT cu.user_id as userId, cu.user_name as userName,
            cu.status,cup.mobile as mobile, cup.is_mobile_verified as isMobileVerified,
            cup.gender as gender, cnu.rakeback_user as rakebackUser
            FROM
            cp_user cu
            INNER JOIN  cp_user_profile cup on cup.user_id = cu.user_id
            INNER JOIN cp_network_users cnu on cnu.user_id = cu.user_id
            WHERE cnu.ref_user_id =:id`;
            let result = await cardPlayPool.query(query,{  
                replacements: params
            });
            return result[0][0] || {}; 
        } catch(error) { 
            console.log("error: ", error);
            throw error;
        }      
    }

    static async getUserIdsInfo(userIds) {
        try {
            let strQuery = "SELECT u.user_id as userId, u.user_name as userName, up.mobile from cp_user as u LEFT JOIN cp_user_profile up on u.user_id = up.user_id where u.user_id IN (:userIds)";

            let [userInfo] = await cardPlayPool.query(strQuery, { replacements: userIds });
            return userInfo;
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getUserIdsInfo',
                fileName: path.basename(__filename)
            });
            throw error
        }
    }

    static async getDeleteAccountRequestStatus(userId) {
        try {
            let query = 'SELECT * from cp_user_account_action WHERE user_id = $userId ORDER BY id DESC';

            let [[result]] = await cardPlayPool.query(query, {
                bind: { userId }
            });
            return result;
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getDeleteAccountRequestStatus',
                fileName: path.basename(__filename)
            });
            throw error            
        }
    }

    static async getUserDeleteRequestData(maxDeleteUserAccountTime) {
        try {
            let query = `SELECT cuaa.id, cuaa.user_id, cuaa.status, cuaa.request_raised_at, cuaa.created_at, cuaa.updated_at, cu.email FROM cp_user_account_action cuaa INNER JOIN cp_user cu on cuaa.user_id = cu.user_id WHERE cuaa.status = 'DELETE-INITIATED' AND cuaa.request_raised_at < DATE_SUB(NOW(), INTERVAL ${maxDeleteUserAccountTime} DAY)`;

            let [result] = await cardPlayPool.query(query);
            return result;
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getUserDeleteRequestData',
                fileName: path.basename(__filename)
            });
            throw error            
        }
    }

    static async getNpsStatus(userId){
        try {
            let param = {
                userId : userId
            }
            let query = "SELECT nps_status FROM cp_user_status WHERE user_id = :userId";
            let [result, fields] = await cardPlayPool.query(query, {replacements: param});
            return result;
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getNpsStatus',
                fileName: path.basename(__filename)
            });
            throw error    
        }
    }

    static async getUsernameChangeCount(userId){
        try {
            let query = `SELECT username_change_count FROM cp_user_profile WHERE user_id = ${userId}`;
            let [result] = await cardPlayPool.query(query);
            return result[0]['username_change_count'];
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getUsernameChangeCount',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }


    static async insertUserSourceDetail(parameters,options={}, adminName='') {
        try {
           
            let query = `INSERT INTO cp_user_source_history(user_id, source_name, assigned_date, assigned_by, created_at, updated_at)
                 values ($userId, $sourceName, $assignedDate, $assignedBy, $createdAt, $updatedAt)`;
            //parameters have source property in case of signup  while name in case of  affiliate 
            let [result] = await cardPlayPool.query(query, {
                bind:{
                    userId:parameters.userId,
                    sourceName: parameters.source || parameters.name || '',
                    assignedDate:moment().format("YYYY-MM-DD HH:mm:ss"),
                    assignedBy: adminName,
                    createdAt: moment().unix(),
                    updatedAt: moment().unix(),
                  },
                  transaction: options.transaction 
            });
            return result;
        } catch (error) {
            throw error;
        }
    }

    static async updateAffiliateSourceHistory(userId) {
        try {
            let endDate=moment().format("YYYY-MM-DD HH:mm:ss")
            let query = `UPDATE cp_user_source_history SET end_date=$endDate where user_id=$userId and end_date IS NULL`;
            let [result] = await cardPlayPool.query(query, {
                bind: { endDate, userId }
            });
            return result;
        } catch (error) {
            throw error;
        }
    }

    static async getUserEmail(userId){
        try {
            let query = `SELECT email FROM cp_user WHERE user_id = ${userId}`;

            let [result] = await cardPlayPool.query(query);
            return result[0];
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getUserEmail',
                fileName: path.basename(__filename)
            });
            throw error;        
        }
    }

    static async getIdenticalOldUsernames(username){
        try {
            let query = `SELECT history.user_id AS userId, history.old_username AS userName,usr.network_id AS networkId FROM cp_username_history history JOIN cp_user_profile usr ON usr.user_id = history.user_id WHERE history.old_username LIKE '` + username + `%' AND history.STATUS = 1`;
            let [result] = await cardPlayPool.query(query);
            return result;
        } catch (error) {
            logger.error({
                err: error,
                methodName: 'getIdenticalOldUsernames',
                fileName: path.basename(__filename)
            });
            throw error;
        }
    }

    static async getUsersInfo({ userIds }) {
        try {
            let query = `SELECT user_id as userId, user_name as userName from cp_user where user_id in (:userIds)`;
            let [result, fields] = await cardPlayPool.query(query, {
                replacements: { userIds }
            });
            if (result && result.length) {
                return result;
            }

            return [];
        } catch (error) {
            throw error;
        }
    }

    static async checkReferralCode(referCode) {
        try {
            let query = `SELECT referral_code as referCode  FROM cp_raf_referral_details WHERE referral_code = $referCode`;
            let [result, fields] = await cardplayPokerPool.query(query, {
                bind: { referCode }
            });
            return result[0];
        } catch (error) {
            throw error;
        }
    }
};




