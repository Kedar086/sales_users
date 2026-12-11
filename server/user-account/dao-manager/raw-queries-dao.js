"use strict";
const cardPlayPool = require("../../utils/db-connection").cardPlayPool;
const cardplayPokerPool = require("../../utils/db-connection").cardplayPokerPool;
const moment = require("moment");
const constant = require("./../../utils/constants");
const { logger } = require("../../utils/logger");
module.exports = class RawQueries {
 
  static async setUserSettingsForCard(values,userId,cardValue=1){
    try{
       let exists = await RawQueries.checkIfUserSettingsExists.bind(this)(userId)
        if(exists){
            return 0
        }
        let strItems =  ``
        values.forEach((item,index)=>{
          console.log("index: :",index)
          let arrayLength = values.length
          if(!item.status){
            item.status = "ACTIVE"
          }
            strItems += `(${userId}, ${JSON.stringify(item.propertyName)},  ${JSON.stringify(cardValue)}, ${JSON.stringify(item.status)})`
            if(!(arrayLength === (index+1))){
              strItems += ","
            }
        })
        let strQuery1 = `INSERT INTO cardplay_poker.cp_user_settings (user_id ,property_name ,property_value,status) VALUES` ;
        strQuery1  = strQuery1+strItems
        console.log("reached here::",strQuery1)

        let [result] = await cardplayPokerPool.query(strQuery1);
        console.log("strQuery1 :: ",strQuery1)
        if (result.length)
            return result;
        else return 0;
    }
    catch(err){
        logger.error({
            "message":err.message,
            "error":err,
            "methodName":"setUserSettingsForCard"
        })
    }
}

static async checkIfUserSettingsExists(userId){
  try{
    console.log("inside user settings")
      let query = `SELECT user_id from cardplay_poker.cp_user_settings where user_id=? AND property_name = 'FOUR_COLOR_DECK'`;
      console.log("query :: ",query)
      let [result] = await cardplayPokerPool.query(query, {
          replacements: [userId],
      });
      console.log("result:::",result)
       if (result.length)
          return true;
      else return false;
  }
  catch(err){
      logger.error({
          "message":err.message,
          "error":err,
          "methodName":"checkIfUserSettingsExists"
      })
  }
}

  static async getAccountDetails(userId) {
    try {
      // let query = `SELECT 
      //                   @ib := promo_chips ib,
      //                   @tbChips := tb_chips tbChips,
      //                   @redeemable := (ifnull(real_chips,0) + deposite) redeemable,
      //                   (SELECT CONCAT(first_name , " " , last_name ) FROM cp_user_profile where user_id = a.user_id limit 1) fullName,(SELECT user_name FROM cp_user where user_id = a.user_id limit 1) userName,
      //                   IFNULL((SELECT chips FROM cp_game_accounts WHERE chip_type = "freeroll"  and user_id = a.user_id limit 1), 0) freeroll,
      //                   IFNULL((SELECT chips FROM cp_game_accounts WHERE chip_type = "payoff_bonus" and user_id = a.user_id limit 1), 0) booster,
      //                   @vip := IFNULL((SELECT chips FROM cp_game_accounts WHERE chip_type = "vip"  and user_id = a.user_id limit 1), 0 ) vip ,
      //                   (@redeemable + @ib+ @vip + @tbChips) total
      //                   FROM cp_user_account a , (SELECT @redeemable :=0, @vip := 0, @ib := 0, @tbChips := 0) b
      //                   WHERE a.user_id = $1 limit 1`;

      let query = `SELECT 
						cua.user_id userId, 
						CONCAT(cup.first_name, " ", cup.last_name) as fullName, 
						cu.user_name as userName,
						cua.deposite, 
						cua.promo_chips bonus, 
						cua.promo_chips_awarded lockedBonus, 
						cua.winning_amt redeemable, 
						cua.winning_percentage winningPercentage, 
						IFNULL((SELECT chips FROM cp_game_accounts WHERE chip_type = "payoff_bonus" and user_id = cua.user_id limit 1), 0) booster 
						FROM cp_user_account cua 
						JOIN cp_user_profile cup ON cua.user_id = cup.user_id 
						JOIN cp_user cu ON cu.user_id = cua.user_id 
						WHERE cua.user_id = $1 LIMIT 1`; 

      const result = await cardPlayPool.query(query, { bind: [userId] });
      return result[0];
    } catch (error) {
      throw error;
    }
  }
  static async getUserAccountDetail(userId) {
    try {
      let strQuery = `SELECT @userName :=(SELECT user_name FROM cp_user WHERE user_id=account.user_id) userName,(SELECT IFNULL(chips,0) FROM cp_chip_accounts WHERE user_id = account.user_id 
            and chip_type='HOLD_AMT') as holdAmt ,IFNULL(account.deposite,0) as deposit,IFNULL(account.promo_chips,0) as ib, IFNULL(account.real_chips,0) as realChips,IFNULL(account.tb_chips,0) as 
            tb,@fullName :=(SELECT CONCAT(first_name , " " , last_name ) fullName FROM cp_user_profile where user_id = account.user_id) as fullName FROM cp_user_account as account where account.user_id=$userId`;
      const result = await cardPlayPool.query(strQuery, {
        bind: { userId: userId },
      });
      return result[0];
    } catch (error) {
      throw error;
    }
  }

   static async getUserChipAccount(userId) {
    try {
      let strQuery = `SELECT chip_type as chipType ,IFNULL(chips,0) as chips from cp_chip_accounts WHERE user_id=:userId and chip_type = 'HOLD_AMT'`;
      const result = await cardPlayPool.query(strQuery, {
        replacements: { chipType: constant.CHIP_TYPE, userId: userId },
      });
      return result[0];
    } catch (error) {
      throw error;
    }
  }

  static async getUserGameAccount(userId) {
    try {
      let strQuery = `SELECT chip_type as chipType ,IFNULL(chips,0) as chips,modified_on from cp_game_accounts WHERE user_id=:userId and chip_type IN (:chipType)`;
      const result = await cardPlayPool.query(strQuery, {
        replacements: { chipType: constant.CHIP_TYPE, userId: userId },
      });
      return result[0];
    } catch (error) {
      throw error;
    }
  }
  static async getuserWiseBonusAmount(userId) {
    try {
      let strQuery = `SELECT bonus_type as chipType, IFNULL(SUM(bonus_amt), 0) AS chips from user_wise_bonus_amount WHERE user_id=:userId and bonus_type = 'VIP_LB'`;
      const result = await cardPlayPool.query(strQuery, {
        replacements: { userId: userId },
      });
      return result[0];
    } catch (error) {
      throw error;
    }
  }
  static async getUserFreerollChips(userId) {
    try {
      let strQuery = `SELECT freeroll_chip_claim_date as claimdate from cp_user_status WHERE user_id=:userId`;
      const result = await cardPlayPool.query(strQuery, {
        replacements: { userId: userId },
      });
    } catch (error) {
      throw error;
    }
  }

  static async getTicketInfo(userId) {
    try {
      let strQuery = `
        SELECT
            td.expiry_date expiryDate,
            td.remarks AS remarks,
            td.tkt_name AS tkt,
            ga.chips AS chips,
            '' AS claim
        FROM
            cp_game_accounts ga
        INNER JOIN cp_ticket_details td ON
            td.tkt_name = ga.chip_type
        WHERE
            ga.user_id = $userId AND ga.chips > 0 AND td.game_type = 'poker'
      `;
      // let strQuery = `SELECT cc.expiry_date expiryDate,bb.remarks_crm as remarks,
      //       bb.tkt,aa.chips as chips,'' as claim FROM cp_game_accounts aa 
      //       INNER JOIN cp_tkt_account_summary bb ON aa.chip_type = bb.tkt 
      //       INNER JOIN cp_ticket_details cc ON cc.tkt_name = aa.chip_type 
      //       WHERE aa.user_id = $userId AND bb.status = 1 AND aa.chips > 0 AND bb.game='poker'`;

      let params = { userId };
      let [doc] = await cardPlayPool.query(strQuery, { bind: params });
      return doc;
    } catch (error) {
      throw error;
    }
  }

  static async getUserDetailsForFreemium({ userId }) {
    try {
      let query = `SELECT a.email, c.mobile, c.first_name firstName, c.last_name lastName,
             user_name userName, c.is_mobile_verified isMobileVerified, c.is_email_verified isEmailVerified,
              s.name as sourceName, IFNULL(ga.chips,0) AS freeroll 
              FROM cp_user a 
              inner join cp_user_profile c on a.user_id = c.user_id 
              left join cp_source s on a.user_id = s.user_id 
              left join cp_game_accounts ga on a.user_id = ga.user_id and chip_type='Freeroll' 
              WHERE a.user_id =$userId LIMIT 1`;
      let [doc, fields] = await cardPlayPool.query(query, {
        bind: { userId },
      });
      return doc[0];
    } catch (error) {
      throw error;
    }
  }

  static async getUserBankingInformationRecord(startTime, endTime) {
    try {
      let query = `SELECT * from cp_user_banking_information_record where linux_modified_on>$startTime and linux_modified_on<$endTime and status=0 and remarks=''`;
      let result = await cardPlayPool.query(query, {
        bind: {
          startTime: startTime,
          endTime: endTime,
        },
      });
      return result[0];
    } catch (error) {
      throw error;
    }
  }

  static async getUnapprovedPANInformation(startTime, endTime) {
    try {
      let query = `SELECT * from cp_user_banking_information ubi left join cp_user_profile cup on cup.user_id=ubi.user_id where ubi.linux_modified_on>$startTime and ubi.linux_modified_on<$endTime  and cup.isapproved_PAN=1 and PAN!=''`;
      //   let query  =`SELECT ubi.user_id,
      //   MAX(ubi.user_id) AS ubi_user_id,
      //   MAX(cup.user_id) AS cup_user_id
      // FROM cp_user_banking_information ubi
      // LEFT JOIN cp_user_profile cup ON cup.user_id = ubi.user_id
      // WHERE ubi.linux_modified_on > $startTime 
      // AND ubi.linux_modified_on < $endTime
      // AND cup.isapproved_PAN = 1
      // AND PAN != ''
      // GROUP BY ubi.user_id;`
      let result = await cardPlayPool.query(query, {
        bind: {
          startTime: startTime,
          endTime: endTime,
        },
      });
      return result[0];
    } catch (error) {
      console.log("Error in ", error.message)
      throw error;
    }
  }
  static async approveUserPanCard(userId, status) {
    try {
      let query = `Update cp_user_profile set isapproved_PAN=$status where user_id=$userId`;
      let result = await cardPlayPool.query(query, {
        bind: {
          userId: userId,
          status: status,
        },
      });
      //   console.log("getUnapprovedPANInformation ",result[0]);
      return result[0];
    } catch (error) {
      throw error;
    }
  }

  static async rejectUserPanCard(userId) {
    try {
      let query = `Update cp_user_banking_information set PAN='' where user_id=$userId`;
      let result = await cardPlayPool.query(query, {
        bind: {
          userId: userId,
        },
      });
      //   console.log("getUnapprovedPANInformation ",result[0]);
      return result[0];
    } catch (error) {
      throw error;
    }
  }

  static async approveUserBankAccount(recordId, status, remarks) {
    try {
      let query = `Update cp_user_banking_information_record set status=$status,remarks=$remarks where id=$recordId`;

      let result = await cardPlayPool.query(query, {
        bind: {
          recordId: recordId,
          status: status,
          remarks: remarks,
        },
      });
      //   console.log("getUnapprovedPANInformation ",result[0]);
      return result[0];
    } catch (error) {
      throw error;
    }
  }
  static async updateUserBankAccount(userBankDetails) {
    try {
      let query = `Update cp_user_banking_information set first_name=$first_name,
            last_name=$last_name,account_number=$account_number,bank_name=$bank_name,bank_address=$bank_address,
            branch_name=$branch_name,account_type=$account_type,IFSC=$IFSC,user_document_type=$user_document_type,user_document=$user_document,bypass_acc=$bypass_acc where user_id=$user_Id`;
      let result = await cardPlayPool.query(query, {
        bind: {
          first_name: userBankDetails.first_name,
          last_name: userBankDetails.last_name,
          account_number: userBankDetails.account_number,
          bank_name: userBankDetails.bank_name,
          bank_address: userBankDetails.bank_address,
          branch_name: userBankDetails.branch_name,
          IFSC: userBankDetails.IFSC,
          account_type: userBankDetails.account_type,
          user_Id: userBankDetails.user_id,
          user_document_type: userBankDetails.user_document_type,
          user_document: "cron",
          bypass_acc: 2,
        },
      });
      //   console.log("getUnapprovedPANInformation ",result[0]);
      return result[0];
    } catch (error) {
      throw error;
    }
  }

  static async insertUserProfileRemarks(userId, remarks, reason, author, status) {
    try {

      if (!author) {
        author = ""
      }
      if (!reason) {
        reason = ""
      }
      console.log("=============author==========")
      let linuxModifiedOn = parseInt(Date.now() / 1000);
      let addedOn = moment().format();
      let desired_status = status ? status : "pending";
      let query =
        "INSERT INTO `cp_user_profile_remarks`(`user_id`, `remarks`, `reason`, `issendmail`, `author`, `desired_status`, `approved_by`, `added_on`, `approver_action`, `approver_date`, `modified_on`, `linux_modified_on`) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)";
      let param = [
        userId,
        remarks,
        reason,
        "not sent",
        author,
        desired_status,
        "",
        addedOn,
        "",
        "",
        addedOn,
        linuxModifiedOn,
      ];

      console.log(query)
      let result1 = await cardPlayPool.query(query, {
        replacements: param,
      });
      return result1;
    } catch (error) {
      throw error;
    }
  }

  static async checkDuplicateBankingInformationRecord(userId, accountNumber) {
    try {
      let query = `SELECT * from cp_user_banking_information_record where user_id!=$userId and account_number=$accountNumber and status=0 `;
      let result = await cardPlayPool.query(query, {
        bind: {
          userId: userId,
          accountNumber: accountNumber,
        },
      });
      return result[0];
    } catch (error) {
      throw error;
    }
  }

  static async checkDuplicateBankingInformation(userId, accountNumber) {
    try {
      let query = `SELECT * from cp_user_banking_information where user_id !=$userId and account_number=$accountNumber`;
      let result = await cardPlayPool.query(query, {
        bind: {
          userId: userId,
          accountNumber: accountNumber,
        },
      });
      return result[0];
    } catch (error) {
      throw error;
    }
  }

  static async getUserDebitBalance(userId) {
    try {
      let strQuery = `SELECT cu.user_id userId,cu.user_name userName,cu.status,IFNULL((cga.chips - cga1.chips - cga2.chips ),0) as 'real',0, IFNULL(cga1.chips,0) ib, IFNULL(cga2.chips,0)tb ,IFNULL(cga3.chips,0) bb from cp_user cu LEFT JOIN cp_game_accounts cga1 ON cga1.user_id = cu.user_id AND cga1.chip_type = 'VIP_IB' LEFT JOIN cp_game_accounts cga2 ON cga2.user_id = cu.user_id AND cga2.chip_type = 'VIP_TB' LEFT JOIN cp_game_accounts cga3 ON cga3.user_id = cu.user_id AND cga3.chip_type = 'payoff_bonus' LEFT JOIN cp_game_accounts cga ON cu.user_id = cga.user_id AND cga.chip_type = 'VIP' where cu.user_id in(:userId) GROUP BY cu.user_id`;
      const result = await cardPlayPool.query(strQuery, {
        replacements: { userId },
      });
      return result[0];
    } catch (error) {
      throw error;
    }
  }

  static async getDisputeRaisedList({
    disputeRaised,
    fromDate,
    toDate,
    userId,
    disputeId,
  }) {
    try {

      fromDate = moment(fromDate).startOf('day').unix();
      toDate = moment(toDate).endOf('day').unix();
      let query = `select cp_user_block.*, cp_user.user_name from cp_user_block left join cp_user on cp_user_block.user_id=cp_user.user_id where cp_user_block.dispute_time >= ${fromDate} and cp_user_block.dispute_time <= ${toDate}`;
      if (disputeRaised == 1) query += `  and cp_user_block.status != 4 and cp_user_block.dispute_raised = 1 `;
      if (userId) query += ` and cp_user_block.user_id = ${userId}`;
      if (disputeId) query += ` and cp_user_block.id = ${disputeId}`;
      if (disputeRaised == 2) {
        query += ` and cp_user_block.dispute_raised = 2 `
      } else if (disputeRaised == 3) {
        query += ` and cp_user_block.dispute_raised = 3 `;
      }

      const [result] = await cardPlayPool.query(query);
      return result;
    } catch (error) {
      throw error;
    }
  }
  static async getBlockUser({ disputeId }) {
    try {
      let query = `select * from cp_user_block where id = ${disputeId}`;
      const [[result]] = await cardPlayPool.query(query);
      return result;
    } catch (error) {
      throw error;
    }
  }

  static async updateTable(tableName, updateObject, whereObject, databaseName = '') {
    try {
      let sql = `update ${tableName} set`;
      Object.keys(updateObject).forEach((field) => {
        sql =
          sql +
          " " +
          field +
          " = " +
          `${isNaN(Number(updateObject[field]))
            ? '"' + updateObject[field] + '"'
            : updateObject[field]
          },`;
      });
      sql = sql.trim();
      sql = sql.slice(0, -1);
      sql = sql + " where";
      Object.keys(whereObject).forEach((field) => {
        sql =
          sql +
          " " +
          field +
          " " +
          `${isNaN(Number(whereObject[field]))
            ? '"' + whereObject[field] + '"'
            : whereObject[field]
          } and`;
      });
      sql = sql.trim();
      sql = sql.slice(0, -3);
      sql = sql.trim();
      let db;
      if (databaseName == 'cardPlayPool') {
        db = cardPlayPool;
      }
      else if (databaseName == 'cardplayPokerPool') {
        db = cardplayPokerPool
      }
      await db.query(sql);
      return true;
    } catch (error) {
      throw error;
    }
  }

  static async insertTable(tableName, insertObject, databaseName = '') {
    try {
      let sql = `insert into ${tableName} (`;
      const replacements = [];
      Object.keys(insertObject).forEach((field) => {
        sql = sql + field + ", ";
        replacements.push(insertObject[field]);
      });
      sql = sql.trim();
      sql = sql.slice(0, -1);
      sql = sql + ") values (";
      replacements.forEach((item) => {
        sql += `${isNaN(Number(item)) ? '"' + item + '"' : item}, `;
      });
      sql = sql.trim();
      sql = sql.slice(0, -1);
      sql += ")";
      let db;
      if (databaseName == 'cardPlayPool') {
        db = cardPlayPool;
      }
      else if (databaseName == 'cardplayPokerPool') {
        db = cardplayPokerPool
      }
      await db.query(sql);
      return true;
    } catch (error) {
      throw error;
    }
  }

  static async getTable(databaseName, tableName, whereObject) {
    try {
      let sql = `select * from ${tableName} where`;
      Object.keys(whereObject).forEach((field) => {
        sql =
          sql +
          " " +
          field +
          " " +
          `${isNaN(Number(whereObject[field]))
            ? '"' + whereObject[field] + '"'
            : whereObject[field]
          } and`;
      });
      console.log(sql)
      sql = sql.trim();
      sql = sql.slice(0, -3);
      sql = sql.trim();
      let db;
      if (databaseName == 'cardPlayPool') {
        db = cardPlayPool;
      }
      else if (databaseName == 'cardplayPokerPool') {
        db = cardplayPokerPool
      }
      const [result] = await db.query(sql);
      return result;
    } catch (err) {
      throw err;
    }
  }

  static async getUserInfo(userId) {
    try {
      const userQuery = `select * from cp_user where ${isNaN(Number(userId)) ? "user_name" : "user_id"
        } = "${userId}"`;
      const [[user]] = await cardPlayPool.query(userQuery);
      if (!user) throw new Error("User not found");
      return user;
    } catch (error) {
      throw error;
    }
  }

  static async getAdminName(userId) {
    try {
      const userQuery = `select user_name from cp_user where user_id= ${userId}`
      const [[userName]] = await cardPlayPool.query(userQuery);
      let user_name = userName.user_name;
      if (!user_name) throw new Error("User not found");
      return user_name;
    } catch (error) {
      throw error;
    }
  }

  static async getScreenName(userId) {
    try {
      const userQuery = `select screen_name from cp_user where user_id= ${userId}`
      const [[screenName]] = await cardPlayPool.query(userQuery);

      let screen_name = screenName.screen_name;
      if (!screen_name) throw new Error("User not found");
      return screen_name;
    } catch (error) {
      throw error;
    }
  }

  static async getUserProfile(userId) {
    try {
      const userProfileQuery = `select * from cp_user_profile where user_id = ${userId}`;
      const [[userProfile]] = await cardPlayPool.query(userProfileQuery);
      if (!userProfile) throw new Error("user profile not found");
      return userProfile;
    } catch (error) {
      throw error;
    }
  }

  /*
    Method to fetch pending mobile approver requests 
  */

  static async getUserListMobile(status, mobile) {
    try {
      const usersListQuery = `select * from cp_user_mobile_change where email ='' and status = ${status} and mobile = ${mobile}`;
      console.log(usersListQuery)
      const [usersList] = await cardPlayPool.query(usersListQuery);
      console.log(usersListQuery)
      if (!usersList) throw new Error("No user data  found for approval");
      return usersList;
    } catch (error) {
      throw error;
    }
  }


  /*
    Method to fetch pending mobile approver user request by id
  */

  static async getUserMobileForApprover(id) {
    try {
      const usersListQuery = `select * from cp_user_mobile_change where id = ${id}`;
      const [[usersList]] = await cardPlayPool.query(usersListQuery);
      if (!usersList) throw new Error("No user data  found for approval");
      return usersList;
    } catch (error) {
      throw error;
    }
  }

  static async isUniqueMobileNoUserprofile(mobile, userId) {
    try {
      const usersListQuery = `select * from cp_user_profile where (mobile =${mobile}  or alternate_number =${mobile} )`;
      const [usersList] = await cardPlayPool.query(usersListQuery);
      console.log(usersList)
      if (usersList.length > 0) {
        if (usersList[0]['user_id'] == userId) {
          return false
        } else {
          return true
        }


      } else {
        return false;
      }

    } catch (error) {
      throw error;
    }
  }

  static async getRequestMobileVerification(userId) {
    try {
      const usersListQuery = `select * from cp_mobile_verification where user_id = ${userId}`;
      const [[usersList]] = await cardPlayPool.query(usersListQuery);
      if (!usersList) return false;
      return true;
    } catch (error) {
      throw error;
    }
  }

  static async getRequestMobileVerification(userId) {
    try {
      const usersListQuery = `select * from cp_mobile_verification where user_id = ${userId}`;
      const [[usersList]] = await cardPlayPool.query(usersListQuery);
      if (!usersList) return false;
      return true;
    } catch (error) {
      throw error;
    }
  }


  static async getRequestMobileVerificationPages(userId) {
    try {
      const usersListQuery = `select * from cp_mobile_verification_pages where user_id = ${userId}`;
      const [[usersList]] = await cardPlayPool.query(usersListQuery);
      if (!usersList) return false;
      return true;
    } catch (error) {
      throw error;
    }
  }

  static async getRequestEmailVerificationPages(userId) {
    try {
      const usersListQuery = `select * from cp_email_verification_pages where user_id = ${userId}`;
      const [[usersList]] = await cardPlayPool.query(usersListQuery);
      if (!usersList) return false;
      return true;
    } catch (error) {
      throw error;
    }
  }

  static async addRequestMobileVerificationPages(userId, mobile, verified, token) {
    try {
      const sql = `insert into cp_mobile_verification_pages (user_id, mobile, verified,transaction_token) values(${userId}, ${mobile},${verified},${token})`;
      const [usersList] = await cardPlayPool.query(sql);
      // if (!usersList.affectedRows)
      //   throw new Error(" addRequestMobileVerification failed");
      return true;
    } catch (error) {
      throw error;
    }
  }


  static async addRequestEmailVerificationPages(userId, email, verified, token) {
    try {
      const sql = `insert into cp_email_verification_pages (user_id, email, verified,transaction_token) values(${userId},${email},${verified},${token})`;
      const [usersList] = await cardPlayPool.query(sql);
      return true;
    } catch (error) {
      throw error;
    }
  }
  static async addRequestMobileVerification(mobile, userId) {
    try {
      const sql = `insert into cp_mobile_verification (user_id, mobile, verified) values(${userId},${mobile["mobile"]}, 1)`;
      const [usersList] = await cardPlayPool.query(sql);
      return true;
    } catch (error) {
      throw error;
    }
  }

  static async updateRequestMobileVerification(mobile, userId) {
    try {
      const sql = `update cp_mobile_verification set mobile= ${mobile["mobile"]} , verified = 1 where user_id = ${userId}`;
      const [usersList] = await cardPlayPool.query(sql);
      console.log(usersList)
      // if (!usersList.affectedRows)
      //   throw new Error(" updateRequestMobileVerification failed");
      return true;
    } catch (error) {
      throw error;
    }
  }

  static async updateRequestMobileVerificationPages(userId, mobile, verified, token) {
    try {
      const sql = `update cp_mobile_verification_pages set mobile=${mobile},verified=${verified},transaction_token=${token} where user_id = ${userId}`;
      let [usersList] = await cardPlayPool.query(sql);
      console.log(usersList)
      // if (!usersList.affectedRows)
      //   throw new Error(" updateRequestMobileVerification failed");
      return true;
    } catch (error) {
      throw error;
    }
  }

  static async updateRequestEmailVerificationPages(userId, email, verified, token) {
    try {
      const sql = `update cp_email_verification_pages set email=${email},verified=${verified},transaction_token=${token} where user_id = ${userId}`;
      let usersList = await cardPlayPool.query(sql);
      console.log(usersList)
      // if (!usersList.affectedRows)
      //   throw new Error(" updateRequestMobileVerification failed");
      return true;
    } catch (error) {
      throw error;
    }
  }

  static async updateUserMobileForApprover(status, userId, number_type) {
    try {
      const sql = `update cp_user_mobile_change set status= ${status}  where user_id = ${userId} and number_type = ${number_type}`;
      const [usersList] = await cardPlayPool.query(sql);
      // if (!usersList.affectedRows)
      //   throw new Error(" updateUserMobileForApprover failed");
      return true;
    } catch (error) {
      throw error;
    }
  }

  static async isUsedMobileIn30Days(mobile, userId) {
    try {
      var currentDate = new Date();
      var dayCheck = new Date(new Date().setDate(currentDate.getDate() - 30));
      console.log(dayCheck)
      dayCheck = moment(dayCheck).format("YYYY-MM-DD");
      console.log(dayCheck)
      const usersListQuery = `select * from cp_used_mobiles where mobile_no =${mobile} and  modified_on > ${dayCheck} `;
      const [usersList] = await cardPlayPool.query(usersListQuery);

      if (usersList.length > 0) {
        if (usersList[0]['user_id'] == userId) {
          return false
        } else {
          return true
        }


      } else {
        return false;
      }

    } catch (error) {
      throw error;
    }
  }

  static async addUsedMobileInfo(mobile, userId) {
    try {
      var currentDate = new Date();
      var time = new Date(new Date().setDate(currentDate.getDate() - 30));
      console.log(time)

      time = moment(time).format("YYYY-MM-DD");
      console.log(time)
      const sql = `insert into cp_used_mobiles (user_id, mobile_no) values(${userId},'${mobile["mobile"]}') `;
      const [usersList] = await cardPlayPool.query(sql);

      const oldDataDeleteQuery = `delete from cp_used_mobiles where modified_on < ${time}`;
      const [data] = await cardPlayPool.query(oldDataDeleteQuery);
      console.log(data)
      // if (!usersList.affectedRows)
      //   throw new Error("data deletion from cp_used_mobiles failed");

      return true;
    } catch (error) {
      throw error;
    }
  }

  static async updateUserProfileInfo(mobile, userId) {
    try {
      var userUpdateQuery = "";
      var time = new Date().getTime();
      if (mobile["number_type"] == 1) {
        userUpdateQuery = `update  cp_user_profile set  mobile = ${mobile["mobile"]}, primary_wrong_number = 0 ,linux_modified_on = ${time}  where user_id =  ${userId} `;
      } else {
        userUpdateQuery = `update  cp_user_profile set  alternate_number = ${mobile["mobile"]}, alternate_wrong_number = 0 , linux_modified_on = ${time} where user_id =  ${userId}`;
      }
      const [userUpdateStatus] = await cardPlayPool.query(userUpdateQuery);
      if (!userUpdateStatus) return false;
      return true;
    } catch (error) {
      throw error;
    }
  }

  static async updateSubscribeInfo(user_name, subscribeInfo, userInfo) {
    try {
      const query = `update cp_unsubscribe_mail_sms set mail = "${userInfo["mail"]
        }", sms = ${userInfo["sms"]
        }, added_on = "${moment().format()}" where user_name = ${user_name};`;
      await cardPlayPool.query(query);
      return true;
    } catch (err) {
      throw err;
    }
  }

  static async getBlockRedeemUsersList() {
    try {
      let query =
        "SELECT a.remarks, a.reason, a.modified_on as modifiedOn, b.user_name as userName, c.user_name as authorUserName FROM `cp_redeemption_block` a LEFT join cp_user b on b.user_id = a.user_id LEFT JOIN cp_user c on a.author_id = c.user_id where a.status = 'block'";
      const [result] = await cardPlayPool.query(query);
      return result;
    } catch (err) {
      throw error;
    }
  }
  static async getUserProfileRemarks(userId) {
    try {
      const query =
        "SELECT * FROM `cp_user_profile_remarks` where user_id = $userId ORDER BY `id` DESC";
      const result = await cardPlayPool.query(query, {
        bind: {
          userId: userId,
        },
      });
      return result[0];
    } catch (error) {
      throw error;
    }
  }

  /* Mehtod to Fetch user chips limit Details */
  static async getUserBuyChipLimit(userId) {
    try {

      const query = `select * from cp_user_buychips_limit where user_id = ${userId}`;
      const [[resData]] = await cardPlayPool.query(query);
      console.log("resdata value : ")
      console.log(resData)
      if (resData === undefined) {
        let arr = []
        return arr
      }
      return resData
    } catch (error) {
      throw (error)
    }


  }

  /* Mehtod to Fetch Duplicate users based on card number */
  static async getDuplicateUsersByCardNumber(userId) {

    try {
      const userCardNumberQuery = 'SELECT cardnumber from cp_account_history where user_id = ' + userId + ' GROUP by cardnumber';
      const [userCardNumberList] = await cardPlayPool.query(userCardNumberQuery);
      if (userCardNumberList === undefined) {
        let arr = []
        return arr
      }
      return userCardNumberList
    } catch (error) {
      throw error;
    }

  }

  /* Mehtod to Fetch Duplicate users based on Device Id */
  static async getDuplicateUsersByDeviceId(device_id) {

    try {
      const deviceIdQuery = `select user_id,user_name,device_id, ip_address,added_on,modified_on,status from cp_user where device_id  = "${device_id}"`
      const [deviceID] = await cardPlayPool.query(deviceIdQuery);
      if (deviceID === undefined) {
        let arr = []
        return arr
      }
      return deviceID
    } catch (error) {
      throw error;
    }

  }

  static async getCustomPartner() {
    try {
      let strQuery = `select a.partner_id as partnerId, a.user_id as userId, a.name as tagging, a.percent as percent, a.percent_fee as percentFee, b.user_name as name from cp_partners a inner join cp_user b on a.user_id = b.user_id `;
      let result = await cardPlayPool.query(strQuery);
      return result[0];
    }
    catch (error) {
      throw error;
    }
  }

  static async getCustomPartnerByUserId(userId) {
    try {
      const user_id = parseInt(userId);
      let strQuery = `SELECT user_id as userId, name,  percent,  percent_fee as percentFee from cp_partners where partner_id = ${userId}`;
      let result = await cardPlayPool.query(strQuery);
      console.log(result[0])
      return result[0];

    }
    catch (error) {
      throw error;
    }
  }

  static async getPartnerAllowedModule(userId) {
    try {
      const user_id = parseInt(userId);
      let strQuery = `SELECT module_id from cp_partner_module_permission where partner_id = ${userId}`;
      let result = await cardPlayPool.query(strQuery);
      return result[0];
    }
    catch (error) {
      throw error;
    }
  }

  /* Mehtod to Fetch Duplicate users based on password and ip address */
  static async getDuplicateUsers(password, ip_address) {

    try {
      const duplicateUserQuery = `select user_id,user_name,password,ip_address, device_id,added_on,modified_on,status from cp_user where (password = "${password}" or ip_address = "${ip_address}")`;
      const [duplicate] = await cardPlayPool.query(duplicateUserQuery);
      if (duplicate === undefined) {
        let arr = []
        return arr
      }
      return duplicate
    } catch (error) {
      throw error;
    }

  }


  /* Mehtod to Fetch  users account history based on card number*/
  static async getAccountHistoryByCardnumber(cardnumber) {

    try {
      const userCardInfoQuery = `select * from cp_account_history where cardnumber = ${cardnumber}`;
      const [userCardInfoList] = await cardPlayPool.query(userCardInfoQuery);
      if (userCardInfoList === undefined) {
        let arr = []
        return arr
      }
      return userCardInfoList
    } catch (error) {
      throw error;
    }

  }

  /* Mehtod to update user buy chip limits*/
  static async updateUserBuyChipLimit(data) {

    try {
      const updateQuery = `update cp_user_buychips_limit set 
      card_limit = ${data.card_limit},
      creditcard_limit = ${data.creditcard_limit}, 
      noncard_limit = ${data.noncard_limit}, 
      card_transaction_limit = ${data.card_transaction_limit}, 
      noncard_transaction_limit = ${data.noncard_transaction_limit}, 
      payuwallet_limit = ${data.payuwallet_limit}, 
      paytm_limit = ${data.paytm_limit}, 
      ipayy_limit = ${data.ipayy_limit}, 
      citruswallet_limit = ${data.citruswallet_limit}, 
      noof_express_redeem = ${data.noof_express_redeem}, 
      monthly_promo_awarded_limit = ${data.monthly_promo_awarded_limit}, 
      monthly_payoff_bonus_limit = ${data.monthly_payoff_bonus_limit} where user_id = "${data.userId}"`;
      await cardPlayPool.query(updateQuery);
      return true

    } catch (error) {
      throw error;
    }

  }


  /* Mehtod to  List all user name change request pending for approval */
  static async changeUserNameApprovalList(fromDate, toDate) {

    try {
      let query = `select id ,user_id, old_username, requested_username, requested_by, linux_added_on as requested_date, reason from cp_username_history where linux_modified_on between ${fromDate} and ${toDate} and status = 0`;
      const [userCardInfoList] = await cardPlayPool.query(query);
      if (userCardInfoList === undefined) {
        let arr = []
        return arr
      }
      return userCardInfoList
    } catch (error) {
      throw error;
    }

  }

  /* Mehtod to  List all user mobile number  change request pending for approval */
  static async changeMobileNumberApprovalList() {

    try {
      const query = `select a.id as id,a.user_id as user_id, a.mobile as new_number, b.user_name as user_name ,a.number_type as update_request_for , b.email as existing_email, c.mobile as existing_primary_mobile, c.alternate_number as existing_alternate_mobile  from cp_user_mobile_change a inner join cp_user b on a.user_id = b.user_id  inner join cp_user_profile c on c.user_id = a.user_id where a.status = 0 and a.email = ''`;
      const [list] = await cardPlayPool.query(query);
      if (list === undefined) {
        let arr = []
        return arr
      }
      return list
    } catch (error) {
      throw error;
    }

  }

  /* Mehtod to  List all user email change request pending for approval */
  static async changeEmailApprovalList() {

    try {
      const query = `select a.id as id, a.email as new_email, b.user_id as user_id, b.user_name as user_name , b.email as existing_email from cp_user_mobile_change a inner join cp_user b on a.user_id = b.user_id where a.status = 0 and a.email != '';`;
      const [list] = await cardPlayPool.query(query);
      if (list === undefined) {
        let arr = []
        return arr
      }
      return list
    } catch (error) {
      throw error;
    }

  }

  /* check request exist for userId email chagne request  */
  static async reqCheckByIdEmailChange(userId) {

    try {
      const userIdExistsQuery = `select * from cp_user_mobile_change where user_id = "${userId}" and status = 0 and email != ''`;
      const [[userIdExists]] = await cardPlayPool.query(userIdExistsQuery);
      if (userIdExists === undefined) {
        let arr = []
        return arr
      }
      return userIdExists
    } catch (error) {
      throw error;
    }

  }

  /* check request exist for reqId email chagne request  */
  static async reqCheckByReqIdEmailChange(requestId) {

    try {
      const requestIdExistsQuery = `select * from cp_user_mobile_change where id = "${requestId}" and status = 0 and email != ''`;
      const [[requestIdExists]] = await cardPlayPool.query(requestIdExistsQuery);
      if (requestIdExists === undefined) {
        let arr = []
        return arr
      }
      return requestIdExists
    } catch (error) {
      throw error;
    }

  }

  /* email status update for approval request cp_user_mobile_change  */

  static async updateEmailApproveRequestStatus(userId, status) {

    try {
      const approvalUpdateQuery = `update cp_user_mobile_change set status = ${status} where user_id = "${userId}" and status = 0 and email != ''`;
      await cardPlayPool.query(approvalUpdateQuery);
      return true
    } catch (error) {
      throw error;
    }

  }

  static async updateUserEmailById(email, userId) {

    try {
      const userUpdateQuery = `update cp_user set email = "${email}" , is_modify = '1' where user_id = "${userId}"`;
      await cardPlayPool.query(userUpdateQuery);
      return true
    } catch (error) {
      throw error;
    }

  }

  /* check interal user by user_name   */
  static async checkInternalUser(user_name) {

    try {
      const internalUserQuery = `select * from cp_office_user_game_play where user_name = "${user_name}"`;
      const [[isInternalUser]] = await cardPlayPool.query(internalUserQuery);
      if (isInternalUser === undefined) {
        let arr = []
        return arr
      }
      return isInternalUser
    } catch (error) {
      throw error;
    }

  }


  /*   Checking if the username change request already exists  */
  static async usernameHistoryCheck(user_id) {

    try {
      const ReqExistQuery = `select * from cp_username_history where user_id = ${user_id} and status = 0`;
      console.log(ReqExistQuery)
      const [reqExist] = await cardPlayPool.query(ReqExistQuery);
      console.log(reqExist)

      if (reqExist === undefined) {
        let arr = []
        return arr
      }
      return reqExist
    } catch (error) {
      throw error;
    }

  }


  /*   Checking if the new username already exists  */
  static async newUsernameExistCheck(newUserName) {
    try {
      // let extraParams = isAdmin ? `` : `AND network_id = ${network_id}`
      const userNameExistQuery = `select * from cp_user where user_name = "${newUserName}"`;
      console.log(userNameExistQuery)
      const [[userNameExist]] = await cardPlayPool.query(userNameExistQuery);
      console.log(userNameExist)
      // if(userNameExist === undefined){        
      //   return true
      // }

      if (!userNameExist) {
        // let extraParams = isAdmin ? `` : `and network_id = (${network_id}) and  status != 2`
        const userNameSearchInHistory = `select * from cp_username_history where (old_username = '${newUserName}' or  requested_username = '${newUserName}') limit 1 `
        console.log(userNameSearchInHistory)
        const [[userNameHistory]] = await cardPlayPool.query(userNameSearchInHistory)
        console.log(userNameHistory)

        if (userNameHistory === undefined) {
          return false
        }

        if (userNameHistory.length > 0) {
          return true
        }

      }

      return true
    } catch (error) {
      if (userNameHistory === undefined) {
        return true
      }

      if (userNameHistory.length > 0) {
        return false
      }

    }
    return false
  } catch(error) {
    throw error;
  }


  /*   Checking if the new temporary username already exists  */
  static async temporaryUsernameExistCheck(usernameArr) {
    try {

      // first take an array of usernames to be searched
      //converting it into a string
      let usernameStr = "(";
      usernameArr.forEach(e => {
        usernameStr += `'${e}',`;
      })
      usernameStr = usernameStr.slice(0, -1);
      usernameStr += ")";

      // first searching in cp_user
      const userNameExistQuery = `select user_name from cp_user where user_name IN ${usernameStr}`;
      const [userNameExist] = await cardPlayPool.query(userNameExistQuery);

      let arr = [];
      if (userNameExist.length) {
        userNameExist.forEach(e => {
          arr.push(e['user_name']);
        })
      }

      // removing those usernames which are already present in cp_user
      usernameArr = usernameArr.filter(e => !arr.includes(e))

      if (usernameArr.length == 0) {
        return arr;
      }

      let newusernameStr = "(";
      usernameArr.forEach(e => {
        newusernameStr += `'${e}',`;
      })
      newusernameStr = newusernameStr.slice(0, -1);
      newusernameStr += ")";

      // now searching those usernames in cp_username_history
      const userNameSearchInHistory = `select old_username, requested_username from cp_username_history where (old_username IN ${newusernameStr} or   requested_username IN ${newusernameStr}) and  status != 2 limit 1 `;
      const [userNameHistory] = await cardPlayPool.query(userNameSearchInHistory)

      // pushing the results from above query in arr
      if (userNameHistory.length) {
        userNameHistory.forEach(e => {
          if (usernameArr.includes(e['old_username'])) {
            arr.push(e['old_username']);
          }
          if (usernameArr.includes(e['requested_username'])) {
            arr.push(e['requested_username'])
          }
        })
      }

      // arr consists of all those unique usernames which are either in cp_user or cp_username_history
      return arr;
    }

    catch (error) {
      throw error;
    }

  }


  /*   // Inserting profile remarks  */
  static async insertProfileRemarks(user, adminId, reason) {

    try {

      let remarksInsertQuery =
        "INSERT INTO `cp_user_profile_remarks`(`user_id`, `remarks`, `reason`, `issendmail`, `author`, `desired_status`, `approved_by`, `added_on`, `approver_action`, `approver_date`, `modified_on`, `linux_modified_on`) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)";
      await cardPlayPool.query(remarksInsertQuery, {
        replacements: [
          user.user_id,
          reason,
          "username change request",
          "not sent",
          adminId,
          "pending",
          "",
          moment().format(),
          "",
          "",
          moment().format(),
          parseInt(Date.now() / 1000),
        ],
      });
    } catch (error) {
      throw error;
    }

  }
  /*    Adding username change request  */
  static async insertUserNameChangeRequest(user, newUserName, adminUserName, reason) {

    try {

      let requestInsertQuery =
        "INSERT INTO `cp_username_history`(`user_id`, `old_username`, `requested_username`, `requested_by`, `approved_by`, `reason`, `remarks`, `status`, `linux_added_on`, `linux_modified_on`) VALUES (?,?,?,?,?,?,?,?,?,?)";
      await cardPlayPool.query(requestInsertQuery, {
        replacements: [
          user.user_id,
          user.user_name,
          newUserName,
          adminUserName,
          "",
          reason,
          "",
          0,
          parseInt(Date.now() / 1000),
          parseInt(Date.now() / 1000),
        ],
      });
    } catch (error) {
      throw error;
    }

  }

  /*    Adding successful username change request   */
  static async insertSuccessfulUserNameChangeRequest(user, newUserName, adminUserName, reason) {

    try {

      let requestInsertQuery =
        "INSERT INTO `cp_username_history`(`user_id`, `old_username`, `requested_username`, `requested_by`, `approved_by`, `reason`, `network_id`,`remarks`, `status`, `linux_added_on`, `linux_modified_on`) VALUES (?,?,?,?,?,?,?,?,?,?,?)";
      await cardPlayPool.query(requestInsertQuery, {
        replacements: [
          user.user_id,
          user.user_name,
          newUserName,
          adminUserName,
          adminUserName,
          reason,
          "",
          "",
          1,
          parseInt(Date.now() / 1000),
          parseInt(Date.now() / 1000),
        ],
      });
    } catch (error) {
      throw error;
    }

  }

  /*   user info by email  */
  static async getUserInfoByEmail(email) {

    try {
      const emailUserQuery = `select * from cp_user where email = "${email}"`;
      const [emailUser] = await cardPlayPool.query(emailUserQuery);
      if (emailUser === undefined) {
        let arr = []
        return arr
      }
      return emailUser
    } catch (error) {
      throw error;
    }

  }


  /*  Check email request is already pending for approval   */
  static async checkEmailChangeRequest(user_id) {

    try {
      const pendingQuery = `select * from cp_user_mobile_change where user_id = ${user_id} and status = 0 and email != ''`;
      const [pending] = await cardPlayPool.query(pendingQuery);
      if (pending === undefined) {
        let arr = []
        return arr
      }
      return pending
    } catch (error) {
      throw error;
    }

  }

  /*   Adding email change request   */
  static async addEmailChangeRequest(user_id, email) {

    try {
      let requestInsertQuery = "INSERT INTO `cp_user_mobile_change`(`user_id`, `email`, `added_on`) VALUES (?,?,?)";
      await cardPlayPool.query(requestInsertQuery, {
        replacements: [user_id, email, moment().format()],
      });

    } catch (error) {
      throw error;
    }

  }

  /*  Check mobile request is already pending for approval   */
  static async checkMobileChangeRequest(user_id) {

    try {
      const pendingQuery = `select * from cp_user_mobile_change where user_id = ${user_id} and status = 0`;
      const [[pending]] = await cardPlayPool.query(pendingQuery);
      if (pending === undefined) {
        let arr = []
        return arr
      }
      return pending
    } catch (error) {
      throw error;
    }

  }

  /*   Adding mobile change request   */
  static async addMobileChangeRequest(user, mobile, numberType) {

    try {
      let requestInsertQuery =
        "INSERT INTO `cp_user_mobile_change`(`user_id`, `mobile`, `number_type`, `email`, `status`, `added_on`, `modified_on`) VALUES (?,?,?,?,?,?,?)";
      await cardPlayPool.query(requestInsertQuery, {
        replacements: [
          user.user_id,
          mobile,
          numberType,
          "",
          0,
          moment().format(),
          moment().format(),
        ],
      });

    } catch (error) {
      throw error;
    }

  }

  /*  Fetching user name change request details   */
  static async getUserNameChangeRequestDetails(requestId) {

    try {
      const reqHistoryQuery = `select * from cp_username_history where id = "${requestId}"`;
      const [[reqHistory]] = await cardPlayPool.query(reqHistoryQuery);
      if (reqHistory === undefined) {
        let arr = []
        return arr
      }
      return reqHistory
    } catch (error) {
      throw error;
    }

  }

  /*  updating user user name in cp_user table   */
  static async updateApprovedUserName(reqHistory) {

    try {
      const userNameUpdateQuery = `update cp_user set user_name = "${reqHistory.requested_username}" where user_id = ${reqHistory.user_id};`;

      let [result] = await cardPlayPool.query(userNameUpdateQuery);
      return result;
    } catch (error) {
      throw error;
    }
  }

  /*  updating user user name in cp_username_history table   */
  static async updateApprovedUserNameHistory(userId, adminName, status) {

    try {
      const userNameHistoryUpdateQuery = `update cp_username_history set approved_by = "${adminName}", status = ${status}, linux_modified_on = ${parseInt(
        Date.now() / 1000
      )} where user_id = ${userId};`;
      let [result] = await cardPlayPool.query(userNameHistoryUpdateQuery);
      return result;

    } catch (error) {
      throw error;
    }

  }

  /*  updating user profile remarks   */
  static async updaetUserProfileRemarks(data) {

    try {
      const userNameHistoryUpdateQuery = `update cp_user_profile_remarks set user_id = ${data.user_id}, 
      remarks = '${data.remarks}',
      reason = '${data.reason}',
      author = '${data.author}',
      desired_status = '${data.desired_status}',
      added_on = '${data.added_on}',
      linux_modified_on = ${data.linux_modified_on} where user_id = ${data.user_id};`;
      await cardPlayPool.query(userNameHistoryUpdateQuery);

    } catch (error) {
      throw error;
    }

  }

  static async refreshMobile(mobile) {
    try {
      const updateQuery = `UPDATE cp_user_profile SET mobile= "", alternate_number= "", is_mobile_verified=0 WHERE mobile = ${mobile} LIMIT 1`
      await cardPlayPool.query(updateQuery);
    } catch (error) {
      throw error;
    }
  }

  static async deleteUsedMobile(mobile) {
    try {
      const deleteQuery = `DELETE FROM cp_used_mobiles WHERE mobile_no = ${mobile} LIMIT 1`
      await cardPlayPool.query(deleteQuery);
    } catch (error) {
      throw error
    }
  }

  static async deleteMobileVerificationPages(mobile) {
    try {
      const deleteQuery = `DELETE FROM cp_mobile_verification_pages WHERE mobile = ${mobile} LIMIT 1 `
      await cardPlayPool.query(deleteQuery);
    } catch (error) {
      throw error
    }
  }

  static async deleteMobileVerification(mobile) {
    try {
      const deleteQuery = `DELETE FROM cp_mobile_verification WHERE mobile = ${mobile} LIMIT 1 `
      await cardPlayPool.query(deleteQuery);
    } catch (error) {
      throw error
    }
  }

  static async deleteAlternateMobileVerification(alternateNumber) {
    try {
      const deleteQuery = `DELETE FROM cp_mobile_verification WHERE alternate_mobile = ${alternateNumber} LIMIT 1`
      await cardPlayPool.query(deleteQuery);
    } catch (error) {
      throw error
    }
  }

  static async refreshEmail(userId) {
    try {
      const updateQuery = `UPDATE cp_user SET email= "" WHERE user_id = ${userId} LIMIT 1`;
      await cardPlayPool.query(updateQuery);
    } catch (error) {
      throw error;
    }

  }

  /*  Method to fetch admin remarks   */
  static async getAdminRemarksList() {

    try {

      // let query = `select * from cp_admin_remarks where status = 1 order by parent_id asc`;
      //let query = `select r1.id,r1.remarks,r1.parent_id,r2.remarks as parent_remarks from cp_admin_remarks r1 left join r1.parent_id=r2.id where r1.status = 1 order by r1.parent_id asc`;
      let query = `select  r1.id as id, r1.remarks as remarks, r2.remarks as parent_remarks from cp_admin_remarks r1 left join cp_admin_remarks r2 on r1.parent_id = r2.id where r1.status = 1 order by r1.parent_id asc`;

      // Fetching list of name change requests based on input
      const [list] = await cardPlayPool.query(query);
      return list

    } catch (error) {
      throw error;
    }

  }

  /*  Method to fetch master admin remarks   */
  static async getMasterAdminRemarksList() {

    try {

      // let query = `select * from cp_admin_remarks where status = 1 order by parent_id asc`;
      //let query = `select r1.id,r1.remarks,r1.parent_id,r2.remarks as parent_remarks from cp_admin_remarks r1 left join r1.parent_id=r2.id where r1.status = 1 order by r1.parent_id asc`;
      let query = `select id ,remarks from  cp_admin_remarks where parent_id = 0 and status = 1 `;

      // Fetching list of name change requests based on input
      const [list] = await cardPlayPool.query(query);
      return list

    } catch (error) {
      throw error;
    }

  }

  /*  Method to delete  admin remarks   */
  static async deleteAdminRemarks(user_id, id) {

    try {

      // Updating remarks
      let remarksUpdateQuery = `update cp_admin_remarks set status = 0, deleted_by = ${user_id}, deleted_on = ${parseInt(Date.now() / 1000)} where id=${id}`;
      await cardPlayPool.query(remarksUpdateQuery);

    } catch (error) {
      throw error;
    }

  }

  /* fetch admin remarks by id */
  static async adminRemarksListById(id) {

    try {


      const remarkExistQuery = `select * from cp_admin_remarks where id = "${id}"`;
      const [[remarkExist]] = await cardPlayPool.query(remarkExistQuery);
      return remarkExist

    } catch (error) {
      throw error;
    }

  }

  /* check for  admin duplicates  remarks */
  static async adminDuplicateRemarks(remarks, parent_id) {

    try {

      remarks = remarks.trim()
      const duplicateRemarkQuery = `select * from cp_admin_remarks where remarks = "${remarks}" and parent_id = ${parent_id}`;
      const [[duplicateRemark]] = await cardPlayPool.query(duplicateRemarkQuery);
      return duplicateRemark

    } catch (error) {
      throw error;
    }

  }


  /* check for  admin duplicates  remarks */
  static async addadminRemarks(remarks, parent_id, id) {

    try {


      // Adding remarks
      let remarksInsertQuery =
        "INSERT INTO `cp_admin_remarks`(`parent_id`, `level`, `remarks`, `status`, `added_by`, `added_on`) VALUES (?,?,?,?,?,?)";
      await cardPlayPool.query(remarksInsertQuery, {
        replacements: [
          parent_id,
          0,
          remarks,
          1,
          id,
          parseInt(Date.now() / 1000),
        ],
      });

      return true

    } catch (error) {
      throw error;
    }

  }

  /* update   admin  remarks */
  static async updateAdminRemarks(remarks, user_id, id) {

    try {


      // Adding remarks
      let remarksUpdateQuery = `update cp_admin_remarks set remarks = "${remarks}", parent_id = ${user_id} where id=${id}`;
      await cardPlayPool.query(remarksUpdateQuery);

      return true

    } catch (error) {
      throw error;
    }

  }


  /* pending blocked user list  */
  static async getBlockedUser(fromDate, toDate, blockReason, blockType, userId, disputeRaised) {

    try {

      let query = `select a.id as blockRefId, a.user_id as userId, b.user_name as userName, a.block_type as blockType, a.start_time as blockTime, a.end_time as unblockTime, a.remarks as remarks, a.reason as reason , a.block_admin_name as blockRequestedBy, a.unblock_admin_name as unblockRequestedBy, a.unblock_remarks as unblockRemarks, a.linux_added_on as requestedDate, a.approved_by as approvedBy, a.block_time as approveDate  from cp_user_block a left join cp_user b on b.user_id = a.user_id where a.status = ${blockType}`;

      if (blockReason) query += ` and a.reason like "%${blockReason}%"`;

      if (userId) query += ` and a.user_id = ${userId}`;

      if (disputeRaised) query += ` and a.dispute_raised=${disputeRaised}`;

      if (fromDate != '' && toDate != '' && (!blockType || blockType != 2)) {
        query += ` and a.linux_added_on >= ${fromDate} and a.linux_added_on <= ${toDate} `

      }
      else if (blockType && blockType == 2) {
        query += ` and a.linux_modified_on >= ${fromDate} and a.linux_modified_on <= ${toDate}`

      }
      // Fetching list of name change requests based on input
      const [list] = await cardPlayPool.query(query);
      return list
    } catch (error) {
      throw error;
    }

  }


  /* pending blocked user list  */
  static async updateUserBlockStatus(userId, status) {

    try {

      // update cp_user with block status
      const userBlockQuery = `update cp_user set status = "${status}" where user_id = "${userId}"`;
      await cardPlayPool.query(userBlockQuery);

      return true

    } catch (error) {
      throw error;
    }

  }

  static async updateBlockUser(user) {
    const query = `select * from cp_user_block where user_id = ${user.user_id} order by id desc limit 1`;
    const [res] = await cardPlayPool.query(query);
    const blockId = res[0].id;
    if (res.length > 0) {
      if (user.unblock_remarks) {
        const query = `update cp_user_block set unblock_remarks = "unblock_remarks ${user.unblock_remarks}" where id = ${res[0].id};`;
        const [updateRes] = await cardPlayPool.query(query);
        if (updateRes.affectedRows > 0) {
          return res[0].id;
        } else {
          return false;
        }
      } else {
        return false;
      }
    }
  }
  static async insertProfileRemarksBlockData(data) {

    try {
      const userNameHistoryUpdateQuery = `insert cp_user_profile_remarks set user_id = ${data.user_id}, 
      remarks = '${data.remarks}',
      reason = '${data.reason}',
      author = '${data.author}',
      desired_status = '${data.desired_status}',
      added_on = '${data.added_on}',
      linux_modified_on = ${data.linux_modified_on} where user_id = ${data.user_id};`;
      await cardPlayPool.query(userNameHistoryUpdateQuery);

    } catch (error) {
      throw error;
    }
  }
  // Check request is already pending
  static async checkUserBlockedStatus(userId) {
    try {
      const pendingQuery = `select * from cp_user_block where user_id = ${userId} order by id desc limit 1`;
      const [[pending]] = await cardPlayPool.query(pendingQuery);
      return pending;
    } catch (error) {
      throw error;
    }
  }

  // method to add a user to block list
  static async addBlockUser(
    userId,
    blockType = '',
    reason,
    status,
    remarks = '',
    adminName,
    fromDate,
    toDate,
    disputeRaised = '',
  ) {
    try {
      const query =
        "INSERT INTO `cp_user_block` (`user_id`, `block_type`, `status`, `reason`, `remarks`, `dispute_raised`, `block_admin_name`, `linux_modified_on`, `linux_added_on`, start_time, end_time) VALUES (?,?,?,?,?,?,?,?,?,?,?)";
      await cardPlayPool.query(query, {
        replacements: [
          userId,
          blockType,
          status,
          reason,
          remarks,
          disputeRaised,
          adminName,
          parseInt(Date.now() / 1000),
          parseInt(Date.now() / 1000),
          fromDate,
          toDate
        ],
      });
    } catch (error) {
      throw error;

    }
  }
  // Fetching affiliate details

  static async getAffiliateDetails(affiliateName) {
    try {

      const userQuery = `select * from cp_affiliate where affiliate_name = "${affiliateName}"`;
      const [[affiliate]] = await cardPlayPool.query(userQuery);

      return affiliate


    } catch (error) {
      throw error
    }
  }

  static async getAffiliateDetailsById(affiliateId) {
    try {

      const userQuery = `select affiliate_id as affiliateId, affiliate_name as affiliateName, status, added_on as addedOn from cp_affiliate where affiliate_id= "${affiliateId}"`;
      const [[affiliate]] = await cardPlayPool.query(userQuery);

      if (affiliate === undefined) {
        return []
      }

      return affiliate


    } catch (error) {
      throw error
    }
  }

  // insert affiliate details

  static async addAffiliateDetails(affiliateName, status) {
    try {

      const insertAffiliateQuery = `insert into cp_affiliate(affiliate_name, status, added_on) values('${affiliateName}','${status}','${moment().format()}') `
      await cardPlayPool.query(insertAffiliateQuery);


    } catch (error) {
      throw error
    }
  }
  static async updatedAffiliateDetails(affiliateId, status) {
    try {

      const insertAffiliateQuery = `update  cp_affiliate set status = '${status}' where  affiliate_id= ${affiliateId}`
      await cardPlayPool.query(insertAffiliateQuery)


    } catch (error) {
      throw error
    }
  }

  // fetch affiliate list
  static async getAffiliates() {
    try {

      let query = `select affiliate_id as affiliateId, affiliate_name as affiliateName, status as status from cp_affiliate  order by affiliate_id desc`;
      const [list] = await cardPlayPool.query(query);

      return list


    } catch (error) {
      throw error
    }
  }

  // Fetching affiliate details

  static async getUserNameInfo(userName) {
    try {

      const userQuery = `select * from cp_unsubscribe_mail_sms where user_name = "${userName}"`;
      const [info] = await cardPlayPool.query(userQuery);


      return info


    } catch (error) {
      throw error
    }
  }


  // Fetching users with their chat blocked
  static async getBlockedChatUsersList() {
    try {
      // Time stored in database is already in UTC
      // Hence while fetching it we need to add '5 hours 30 minutes' in the database time as our application treats it as GMT.
      let query = "SELECT b.user_name AS userName, DATE_ADD(a.date_time, interval 330 minute) blocked_till FROM cardplay_poker.cp_user_chat_block a INNER JOIN cardplay.cp_user b ON a.user_id = b.user_id ";
      const [result] = await cardPlayPool.query(query);
      return result;
    } catch (err) {
      throw error;
    }
  }



  // Deleting user with unblocked chat from cp_user_chat_block table
  static async deleteUnblockedChatUser(userId) {
    try {
      const deleteQuery = `DELETE FROM cp_user_chat_block WHERE user_id = ${userId}`
      await cardplayPokerPool.query(deleteQuery);
    } catch (error) {
      throw error
    }
  }
  static async getPendingData() {
    try {
      let getQuery = `select name, data AS new_tag, linux_modified_on from cp_custom_data where name like 'change_user_affiliate_tag_%'`
      return await cardPlayPool.query(getQuery);
    } catch (error) {
      throw error
    }
  }


  static async getUsersSourcesRaw(user_ids) {
    try {
      console.log(user_ids)
      const fetchQuery = `select user_id, name from cp_source where user_id in (${user_ids})`
      let data = await cardPlayPool.query(fetchQuery);
      return data;
    } catch (error) {
      throw error
    }
  }
  static async getPendingData() {
    try {
      let getQuery = `select name, data AS new_tag, linux_modified_on from cp_custom_data where name like 'change_user_affiliate_tag_%'`
      return await cardPlayPool.query(getQuery);
    } catch (error) {
      throw error
    }
  }


  static async getUsersSourcesRaw(user_ids) {
    try {
      console.log(user_ids)
      const fetchQuery = `select user_id, name from cp_source where user_id in (${user_ids})`
      let data = await cardPlayPool.query(fetchQuery);
      return data;
    } catch (error) {
      throw error
    }
  }

  static async updateUsernameChangeCount(userId) {
    try {
      let query = `Update cp_user_profile SET username_change_count = username_change_count + 1 where user_id = ${userId}`;
      let [result] = await cardPlayPool.query(query);
      return result;
    } catch (error) {
      logger.error({
        err: error,
        methodName: 'updateUsernameChangeCount',
        fileName: path.basename(__filename)
      });
      throw error
    }

  }

  static async getUsernameChangeCount(userId) {
    try {
      let query = `Select username_change_count from cp_user_profile where user_id = ${userId}`;
      let [result] = await cardPlayPool.query(query);
      return result[0]['username_change_count'];
    } catch (error) {
      logger.error({
        err: error,
        methodName: 'getUsernameChangeCount',
        fileName: path.basename(__filename)
      });
      throw error
    }

  }

  // Deleting user with unblocked chat from cp_user_chat_block table
  static async getCronDetails(cronTime) {
    try {
      const query = `select id, linux_added_on as linuxAddedOn, name, data  from cp_custom_data where name like "auto_reg_tourney_%"and linux_added_on > '${cronTime}' order by data ASC`
      let result = await cardPlayPool.query(query);
      return result[0]
    } catch (error) {
      throw error
    }
  }
  static async getCronInfoForEdit(id) {
    try {

      const query = `select id , linux_added_on as linuxAddedOn, name, data from cp_custom_data  where id = ${id}`
      let result = await cardPlayPool.query(query);
      return result[0]
    } catch (error) {
      throw error
    }
  }

  static async isValidTicketName(currentTime, ticketName) {
    try {
      const query = `select tkt_name from cp_ticket_details where tkt_name='${ticketName}' and game_type = 'poker' and archived = '0' and expiry_date > '${currentTime}'`
      let result = await cardPlayPool.query(query);
      return result[0]
    } catch (error) {
      throw error
    }
  }
  static async getListOfActiveTickets(currentTime) {
    try {
      const query = `select tkt_name from cp_ticket_details where game_type = 'poker' and archived = '0' and expiry_date > '${currentTime}'`
      let result = await cardPlayPool.query(query);
      return result[0]
    } catch (error) {
      throw error
    }
  }
  static async addUserRemarks(remarksobj) {

    try {

      // Adding remarks
      let remarksInsertQuery =
        "INSERT INTO `cp_user_profile_remarks`(`user_id`, `remarks`, `author`, `added_on`, `linux_modified_on`) VALUES (?,?,?,?,?)";
      await cardPlayPool.query(remarksInsertQuery, {
        replacements: [
          remarksobj.user_id,
          remarksobj.remarks,
          remarksobj.author,
          remarksobj.added_on,
          remarksobj.linux_modified_on
        ],
      });

      return true

    } catch (error) {
      throw error;
    }

  }

  static async markusernumber(profileInfo, userId) {
    try {
      let query;
      if (profileInfo.primary_wrong_number == 1) {
        query = `UPDATE cp_user_profile SET primary_wrong_number = 1 WHERE user_id = ${userId}`
      }
      else if (profileInfo.alternate_wrong_number == 1) {
        query = `UPDATE cp_user_profile SET alternate_wrong_number = 1 WHERE user_id = ${userId}`
      }

      const result = await cardPlayPool.query(query);
      return result[0];
    } catch (err) {
      console.log("=================", err)
      throw err;
    }
  }

  static async getUserLastDisputeDao(userId) {
    try {
      let query = `select id, user_id as userId, user_action as userAction , 
      dispute_raised as disputeRaised, status, FROM_UNIXTIME(dispute_time, '%Y-%m-%d %H:%i:%s') as disputeTime from cp_user_block where user_id=${userId} and status!=0 and dispute_raised!=0 order by id desc limit 1`;
      let result = await cardPlayPool.query(query);

      return result[0][0];
    } catch (error) {
      throw error;
    }
  }

  /////////////////////////////////////////////////////////////////////////////////////////////////////////////


  /*   Checking if the screenName change request already exists  */
  static async screenNameHistoryCheck(user_id) {

    try {
      const ReqExistQuery = `select * from cp_screenname_history where user_id = ${user_id} and status = 0`;
      console.log(ReqExistQuery)
      const [reqExist] = await cardPlayPool.query(ReqExistQuery);
      console.log(reqExist)

      if (reqExist === undefined) {
        let arr = []
        return arr
      }
      return reqExist
    } catch (error) {
      throw error;
    }

  };



  /*   Checking if the new username already exists  */
  static async newScreenNameExistCheck(newScreenName) {

    try {
      const screenNameExistQuery = `select * from cp_user where screen_name = "${newScreenName}"`;
      console.log(screenNameExistQuery)
      const [[screenNameExist]] = await cardPlayPool.query(screenNameExistQuery);
      console.log(screenNameExist)


      if (!screenNameExist) {
        const screenNameSearchInHistory = `select * from cp_screenname_history where (old_screen_name = '${newScreenName}' or   requested_screen_name = '${newScreenName}') and  status != 2 limit 1 `
        console.log(screenNameSearchInHistory)
        const [[screenNameHistory]] = await cardPlayPool.query(screenNameSearchInHistory)
        console.log(screenNameHistory)

        if (screenNameHistory === undefined) {
          return false
        }

        if (screenNameHistory.length > 0) {
          return true
        }

      }

      return true
    } catch (error) {
      if (screenNameHistory === undefined) {
        return true
      }

      if (screenNameHistory.length > 0) {
        return false
      }

    }
    return false
  } catch(error) {
    throw error;
  };





  static async getScreenNameChangeCount(userId) {
    try {
      let query = `Select screenname_change_count from cp_user_profile where user_id = ${userId}`;
      let [result] = await cardPlayPool.query(query);
      return result[0]['screenname_change_count'];
    } catch (error) {
      logger.error({
        err: error,
        methodName: 'getScreenNameChangeCount',
        fileName: path.basename(__filename)
      });
      throw error
    }

  }

  /* Get the last updated date */
  static async getLastDateScreenNameChange(userId) {
    try {
      let query = `Select linux_modified_on from cp_screenname_history where user_id = ${userId} ORDER BY linux_modified_on DESC
      LIMIT 1;`;
      let [result] = await cardPlayPool.query(query);
      if (result.length !== 0) {
        return result[0]['linux_modified_on'];
      }
      else {
        return new Date() / 1000;
      }
    } catch (error) {
      logger.error({
        err: error,
        methodName: 'getLastDateScreenNameChange',
        fileName: path.basename(__filename)
      });
      throw error
    }

  }


  /*    Adding successful username change request   */
  static async insertSuccessfulScreenNameChangeRequest(user, newScreenName, adminUserName, reason) {

    try {

      let requestInsertQuery =
        "INSERT INTO `cp_screenname_history`(`user_id`, `old_screen_name`, `requested_screen_name`, `requested_by`, `approved_by`, `reason`, `remarks`, `status`, `linux_added_on`, `linux_modified_on`) VALUES (?,?,?,?,?,?,?,?,?,?)";
      await cardPlayPool.query(requestInsertQuery, {
        replacements: [
          user.user_id,
          user.screen_name,
          newScreenName,
          adminUserName ? adminUserName : user.screen_name,
          adminUserName ? adminUserName : user.screen_name,
          reason,
          "",
          1,
          parseInt(Date.now() / 1000),
          parseInt(Date.now() / 1000),
        ],
      });
    } catch (error) {
      throw error;
    }

  }



  /*  updating user screen name in cp_user table   */
  static async updateApprovedScreenName(reqHistory) {

    try {
      const screenNameUpdateQuery = `update cp_user set screen_name = "${reqHistory.requested_screenname}" where user_id = ${reqHistory.user_id};`;

      let [result] = await cardPlayPool.query(screenNameUpdateQuery);
      return result;
    } catch (error) {
      throw error;
    }
  }


  static async updateScreenNameChangeCount(userId) {
    try {
      let query = `Update cp_user_profile SET screenname_change_count = screenname_change_count + 1 where user_id = ${userId}`;
      let [result] = await cardPlayPool.query(query);
      return result;
    } catch (error) {
      logger.error({
        err: error,
        methodName: 'updateScreenNameChangeCount',
        fileName: path.basename(__filename)
      });
      throw error
    }
  }



  // /*   // Inserting profile remarks  */
  // static async insertProfileRemarks(user, adminId, reason) {

  //   try {

  //     let remarksInsertQuery =
  //       "INSERT INTO `cp_user_profile_remarks`(`user_id`, `remarks`, `reason`, `issendmail`, `author`, `desired_status`, `approved_by`, `added_on`, `approver_action`, `approver_date`, `modified_on`, `linux_modified_on`) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)";
  //     await cardPlayPool.query(remarksInsertQuery, {
  //       replacements: [
  //         user.user_id,
  //         reason,
  //         "username change request",
  //         "not sent",
  //         adminId,
  //         "pending",
  //         "",
  //         moment().format(),
  //         "",
  //         "",
  //         moment().format(),
  //         parseInt(Date.now() / 1000),
  //       ],
  //     });
  //   } catch (error) {
  //     throw error;
  //   }

  // }



  /*    Adding username change request  */
  static async insertScreenNameChangeRequest(user, newScreenName, adminUserName, reason) {

    try {

      let requestInsertQuery =
        "INSERT INTO `cp_screen_history`(`user_id`, `old_screen_name`, `requested_screen_name`, `requested_by`, `approved_by`, `reason`, `remarks`, `status`, `linux_added_on`, `linux_modified_on`) VALUES (?,?,?,?,?,?,?,?,?,?)";
      await cardPlayPool.query(requestInsertQuery, {
        replacements: [
          user.user_id,
          user.screen_name,
          newScreenName,
          adminUserName,
          "",
          reason,
          "",
          0,
          parseInt(Date.now() / 1000),
          parseInt(Date.now() / 1000),
        ],
      });
    } catch (error) {
      throw error;
    }

  }

};





