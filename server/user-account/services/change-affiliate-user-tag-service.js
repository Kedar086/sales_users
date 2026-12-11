"use strict";
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const {
  getUsersSourcesRaw,getPendingData,insertProfileRemarksBlockData,getUserInfo
} = require("../dao-manager/raw-queries-dao");
let customDataDao = require("../dao-manager/custom-data-dao");
let cpUserProfileRemarksDao = require('../dao-manager/cp-user-profile-remarks-dao');
const responseCode = require("../../utils/response-code");
const responseMessage = require("../../utils/response-message");
const _ = require("lodash");
const Sequelize = require("sequelize");
const Op = Sequelize.Op;
const { cardPlayPool } = require("../../utils/db-connection");
const moment = require("moment");
const {insertUserSourceDetail,updateAffiliateSourceHistory} = require('../../user-master/dao-manager/raw-queries-dao');
const {userSourceDao, userDao}= require('../dao-manager');
const format = require("string-template");

//================================= Get Users Source Service =============
// It will fetch data frome cp_source database according to the user_ids array.
const getUsersSourceService = async (user_ids) => {
    let response = Util.responseFormat();
    try {
      let user = {};
      if(user_ids.length>0){
       // all source => which present in cp_source;
       let data1 = await getUsersSourcesRaw(user_ids);
       for (let data of data1[0]) {
       user[data["user_id"]] = data["name"];
        }
        response.data = user;
      }
      response.data = user;

 
    } catch (error) {
      logger.error({
        err: error,
        methodName: "getUsersSourceService",
        fileName: path.basename(__filename),
      });
      response.code = responseCode.SOME_INTERNAL_ERROR;
      response.message = error.message;
    }
    return response;
  };
  
//==========================Get Pending Affiliate Approval Service======================
// It will return all pending affiliate Approval

const getPendingAffiliateApprovalService = async () => {
    let response = Util.responseFormat();
    try {
      let columns = [
        { header: "Select to Approve", key: "checkbox", type: "checkbox", isVisible: true },
        { header: "User Id", key: "userId", type: "number", isVisible: true },
        {
          header: "Current tag",
          key: "currentTag",
          type: "string",
          isVisible: true,
        },
        { header: "New tag", key: "newTag", type: "object", isVisible: true },
      ];
  
      //cp_custom_data => change_user_affiliate_tag_ (name, data)
      let result = await getPendingData();
      logger.info("getPendingData: ",result)
      let users = {};
      for (let row of result[0]) {
        let user_id = row["name"].replace("change_user_affiliate_tag_", "");
        users[user_id] = row;
      }
      let user_ids = Object.keys(users).map(Number);
      let data= await getUsersSourceService(user_ids);
      let users_sources=data.data;

      let keys = Object.keys(users_sources);
  
      for (let user_id in users) {
        if(keys.includes(user_id)){
          users[user_id]["currentTag"]=users_sources[user_id];
        }else{
          users[user_id]["currentTag"]="";
        }
       
      }
      let arrayData = [];
      for(let key in users){
        let insideObject =users[key];
        insideObject.userId=key;
        let modifyObject={
          newTag:insideObject.new_tag,
          linuxModifiedOn: insideObject.linux_modified_on,
          userId:parseInt(insideObject.userId),
          currentTag:insideObject.currentTag
        }
        arrayData.push(modifyObject);
  
      }
  
      // attaching data to the response
      response.data.columns = columns;
      response.data.list = arrayData;
    } catch (error) {
      logger.error({
        err: error,
        methodName: "getPendingAffiliateApproval",
        fileName: path.basename(__filename),
      });
      response.code = responseCode.SOME_INTERNAL_ERROR;
      response.message = error.message;
    }
    return response;
  };
  
//===========================Add Affiliate csv======================
// Uploads and update the data from csv input file

  const addAffiliatecsv = async (files, adminId) => {
    let response = Util.responseFormat();
    try {
      let usersData = [];
      let obj = {};
      usersData = await Util.getCsvData(files);
      console.log("=================",usersData)
      if(usersData.length==0){
        return response=Util.response(responseCode.EMPTY_CSV_FILE,{},responseMessage[responseCode.EMPTY_CSV_FILE])
      }
      let checkkeys= Object.keys(usersData[0]);
    if(checkkeys.length!=2){
      return response = Util.response(
         responseCode.INVALID_FILE_TYPE,{}, responseMessage[responseCode.INVALID_FILE_TYPE]);
   }
     if(checkkeys[0]!="user_id" || checkkeys[1]!="new_tag")
    return response = Util.response(
      responseCode.INVALID_FILE_TYPE,{},responseMessage[responseCode.INVALID_FILE_TYPE]);

      for (let element of usersData) {
        if(element.user_id && element.new_tag){
          obj[element.user_id] = element.new_tag;
        }else{
          return response = Util.response(
            responseCode.EMPTY_FIELD,{},responseMessage[responseCode.EMPTY_FIELD]);
        }
       
      }
      let user_ids = [];
      let user_tag_arr = [];
      user_ids = Object.keys(obj);
      let users_sources = await getUsersSourceService(user_ids);
      console.log(user_ids,"######");
      let users_tag_change_data = await getUserAffiliateTagChangeInfo(user_ids);
      
      user_tag_arr = Object.keys(users_tag_change_data.data);
      let old_tag_change;
      for (let element of usersData) {
        let arr = Object.keys(users_sources.data);
        const current_source = arr.includes(element.user_id)
          ? users_sources.data[element.user_id]
          : " ";
       let valid = element.new_tag != current_source;
        if (user_tag_arr.includes(element.user_id)) {
          old_tag_change = users_tag_change_data.data[element.user_id];
          let myData = JSON.parse(old_tag_change.data);
          let condition = element.new_tag != myData.tag;
          if (condition) {
             await updateUserAffiliateTagChangeInfo(
              element.user_id,
              element.new_tag,
              adminId
            );
          }
          valid = valid && element.new_tag != old_tag_change;
        } else {
          old_tag_change = "-";
           await addUserAffiliateTagChangeInfo(
            element.user_id,
            element.new_tag,
            adminId
          );
        }
      }
      response = Util.response(
        responseCode.SUCCESS);
           
    } catch (error) {
      logger.error({
        err: error,
        methodName: "addAffiliateCsv",
        fileName: path.basename(__filename),
      });
      response.code = responseCode.SOME_INTERNAL_ERROR;
    }
    return response;
  };
  
//===========================addUser Affiliate TagChange Info======================
// Insert new users in the database table

  const addUserAffiliateTagChangeInfo = async (user_id, new_tag, author_id) => {
    let response = Util.responseFormat();
    try {
      if (!user_id) return false;
  
      let data1 = {
        name: "change_user_affiliate_tag_" + user_id,
        data: JSON.stringify({
          tag: new_tag,
          author_Id: author_id,
          linux_modified_on: moment().unix(),
        }),
        linuxAddedOn: moment().unix(),
        linuxModifiedOn: moment().unix(),
      };

      await customDataDao.insert(data1);

    } catch (error) {
      logger.error({
        err: error,
        methodName: "addUserAffiliateTagChangeInfo",
        fileName: path.basename(__filename),
      });
      response.code = responseCode.SOME_INTERNAL_ERROR;
      response.message = error.message;
    }
    return response;
  };
  
  

  
//=======================get User Affiliate TagChange Info======================

  async function getUserAffiliateTagChangeInfo(user_ids) {
    let responseObj = Util.responseFormat();
    try {
        let keys = [],
            users = {};
        user_ids.forEach(user_id => {
            keys.push('change_user_affiliate_tag_'+user_id);
        });

        let query = {
            name: {
                [Op.in]: keys
            },
        };

        let rows = await customDataDao.find({
            query: query,
            attributes: ['name', 'data']
        });

        for (let row of rows) {
            let user_id = row['name'].replace('change_user_affiliate_tag_', '')
            users[user_id] = row;
        }

        responseObj.data = users;

    } catch (error) {
      responseObj.code = responseCode.SOME_INTERNAL_ERROR;
      logger.error({
          err: error,
          methodName: "getUserAffiliateTagChangeInfo",
          fileName: path.basename(__filename),
      });
    }
    return responseObj;
}


  
//=======================update User Affiliate TagChange Info======================
// update existing users tag

async function updateUserAffiliateTagChangeInfo(user_id, new_tag, adminId) {
  let response = Util.responseFormat();
  try {
    let key = "change_user_affiliate_tag_" + user_id;
    let dataToUpdate = JSON.stringify({
      tag: new_tag,
      author_Id: adminId,
      linuxModifiedOn: moment().unix(),
    });
    await customDataDao.update(
      { name: key },
      { data: dataToUpdate }
    );
  } catch (error) {
    logger.error({
      err: error,
      methodName: "updateUserAffiliateTagChangeInf",
      fileName: path.basename(__filename),
    });
    response.code = responseCode.SOME_INTERNAL_ERROR;
    response.message = error.message;
  }
  return response;
}

//=================approve Affiliate Tags======================
// 
const approveAffiliateTags = async (requestObj) => {
  let response = Util.responseFormat();
  try {


      let user_ids= requestObj.userIds;
      
      
      let users = await getUserAffiliateTagChangeInfo(user_ids);
      logger.info({data: users, msg:"getUserAffiliateTagChangeInfo Details"});
      let users_sources = await getUsersSourceWithUtmSources(user_ids);
      logger.info({data: users_sources, msg: "getUsersSourceWithUtmSources"});
      let approved_count = 0,
          utm_source, updated;
      for (let user_id in users.data) {
          updated = false;
          let new_tag_info = users.data[user_id];
          let parseNewData = JSON.parse(JSON.stringify(new_tag_info));
          let new_tag_info_arr = JSON.parse(parseNewData.data);
          let new_tag = new_tag_info_arr['tag'];
          let author_id = new_tag_info_arr['author_Id'];
          let author_info = await userDao.findOne({userId: author_id });
          let author = author_info['userName'];
      
        let sourceInfo = {
          name: new_tag,
          userId: user_id,
          addedOn: moment().format("YYYY-MM-DD HH:mm:ss"),
          linuxAddedOn: moment().unix(),
      } 
          if (Object.keys(users_sources).filter((k) => k == user_id).length > 0) {
          
              let current_tag = users_sources[user_id]['name'] ||'';
             
              if (current_tag == new_tag) {
                  updated = true;
              } else {
                  // Update in cp_source
                  if (users_sources[user_id]['utm_source'] == '') {
                      if (current_tag == '') {
                          utm_source = '""';
                          current_tag = '""';
                      } else {
                          utm_source = current_tag;
                      }
                  } else {
                      utm_source = users_sources[user_id]['utm_source'] + ',' + current_tag;
                  }
                  
                  let result = await userSourceDao.update({
                      userId: user_id
                  }, {
                      name: new_tag,
                      utmSource: utm_source
                  });
                  
                  if (result.length > 0) {
                      updated = true;
                      let sourceRemarksInfo = {
                          userId: user_id,
                          remarks: 'user source changed from' + current_tag + ' to ' + new_tag,
                          author: author,
                          desiredStatus: 'active',
                          approvedBy: requestObj.adminName || '', 
                          approverAction: 'approved',
                          approverDate: moment().format("YYYY-MM-DD HH:mm:ss"),
                          linuxModifiedOn: moment().unix(),
                          addedOn: moment().format("YYYY-MM-DD HH:mm:ss"),
                      }

                      await cpUserProfileRemarksDao.insert(sourceRemarksInfo);
                      
                  }
              }
          } else {
              // Entry missing from cp_source; add entry
               
              let userDetails= await getUserInfo(sourceInfo['userId']).catch(err=> logger.info(err));
              if(!userDetails){
                  response.code=responseCode.USER_NOT_EXIST;
                  return response;
              }
              let dataToUpdate = await userSourceDao.insert(sourceInfo);
               
              if (dataToUpdate) {
                  updated = true;
              }
          }
          await updateAffiliateSourceHistory(user_id);
    
          await insertUserSourceDetail(sourceInfo, author);
          // If successful, remove entry from cp_custom_data
          if (updated) {
              await removeUserAffiliateTagChangeInfo(user_id);
              approved_count++;
          }
      }
      
      response.message= format(
          responseMessage[responseCode.AFFILIATE_APPROVED_COUNT], {
          count: approved_count,
        }
      );
      

  } catch (error) {
      response.code = responseCode.SOME_INTERNAL_ERROR;
      logger.error({
          err: error,
          methodName: "approveAffiliateTags",
          fileName: path.basename(__filename),
      });
  }
  return response;
}

//============================ Get User Source With UTM Source========
//
async function getUsersSourceWithUtmSources(user_ids) {
  let response = Util.responseFormat();
  try {
      let query = {
          user_id: {
              [Op.in]: user_ids
          },
      };
      let data = await userSourceDao.find({
          query: query,
          attributes: ['user_id', 'name', 'utm_source']
      });
      let users = {};
      data.forEach(user => {
          users[user['user_id']] = user;
      });

      return response.data = users;

  } catch (error) {
    response.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
        err: error,
        methodName: "getUsersSourceWithUtmSources",
        fileName: path.basename(__filename),
    });
  }

}

//============================ Remove User Affiliate TagChange Info========
//Remove enteries from the table according the user id

async function removeUserAffiliateTagChangeInfo(userId) {
  let response = Util.responseFormat();
  try {
      let query = {
          name: 'change_user_affiliate_tag_' + userId
      }
      await customDataDao.delete(query);

  } catch (error) {
    response.code = responseCode.SOME_INTERNAL_ERROR;
    logger.error({
        err: error,
        methodName: "removeUserAffiliateTagChangeInfo",
        fileName: path.basename(__filename),
    });
  }
  return response;
}








  module.exports={approveAffiliateTags,getUsersSourceService,getUsersSourceWithUtmSources,removeUserAffiliateTagChangeInfo,getPendingAffiliateApprovalService,addAffiliatecsv,updateUserAffiliateTagChangeInfo,addUserAffiliateTagChangeInfo,getUserAffiliateTagChangeInfo}

  