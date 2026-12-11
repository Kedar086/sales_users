"use strict";
const { rawQueriesDao,userProfileRemarks } = require("../dao-manager");
const responseCode = require("../../utils/response-code");
const responseMessage= require('../../utils/response-message');
const Util = require("../../utils/utils");
const moment = require("moment");
const constant = require("../../utils/constants");
const logger = require('../../utils/logger').logger;
const {updateUserBlockStatus} = require("../dao-manager/raw-queries-dao");

class DisputeRaisedServices {
  generateHeaderList(arr, approvePath,disputeRaised) {
    let final = [];
    Object.keys(arr[0]).forEach((item) => {
      if (
        item !== "linux_modified_on" &&
        item != "linux_added_on" &&
        item !== "id"
      ) {
        let header = item.split("_").join(" ");
        header = header.charAt(0).toUpperCase() + header.slice(1);
        final.push({
          header,
          key: item,
          type: typeof arr[0][item] === "number" ? "number" : "string",
          isVisible: true,
        });
      }
    });
    if(disputeRaised == 1){
    final.push({
      header: "Action",
      type: "action",
      data: [
        {
          name: "Approve",
          url: approvePath,
        },
        {
          name: "Cancel",
          url: approvePath,
        },
      ],
      isVisible: true,
    });
  }
    return final;
  }
  async disputeRaisedList(params) {
    
    let responseObject = Util.responseFormat();
    try {
      const list = await rawQueriesDao.getDisputeRaisedList(params);
      if(list.length === 0){
        responseObject.code=responseCode.SUCCESS;
        responseObject.message=responseMessage[responseCode.No_Record_Found];
         return responseObject;
      }
      
      let disputeArrList=[];
        list.forEach(elem => {
        let disputeObj={};
        disputeObj.id=elem.id;
        disputeObj.userId=elem.user_id;
        disputeObj.userName=elem.user_name;
        disputeObj.status=elem.status;
        disputeObj.blockType=elem.block_type;
        disputeObj.blockTime  = elem.block_time && moment.unix(elem.block_time).format('YYYY-MM-DD HH:mm:ss');
        disputeObj.unblockTime  = elem.unblock_time && moment.unix(elem.unblock_time).format('YYYY-MM-DD HH:mm:ss');
        disputeObj.disputeTime  = elem.dispute_time && moment.unix(elem.dispute_time).format('YYYY-MM-DD HH:mm:ss');
        disputeObj.blockAdminName  = elem.block_admin_name;
        disputeObj.unblockAdminName  =elem.unblock_admin_name;
        disputeObj.reason  = elem.reason;
        disputeObj.unblockRemarks  = elem.unblock_remarks;
        disputeObj.remarks  = elem.remarks;
        disputeObj.disputeRemark  =elem.dispute_remark;
        disputeObj.userAction  =elem.user_action;
        disputeObj.disputeRaised  =elem.dispute_raised
        disputeObj.approvedBy  =elem.approved_by

        disputeArrList.push(disputeObj);
      });
       
      const columns = this.generateHeaderList(
        disputeArrList,
        constant.DISPUTE_REQUEST_API_PATH,
        params.disputeRaised

      );

      responseObject.code = responseCode.SUCCESS;
      responseObject.data = {
        columns,
        disputeArrList,
      };
      
    } catch (error) {
      throw error;
    }
    return responseObject;
  }

  async disputeRequestApprove(params) {
    let { disputeId, action, disputeRemarks, adminId, adminName } = params;
    let responseObject = Util.responseFormat();
    try {
      const disputeInfo = {};
      // disputeInfo.id = disputeId;
      disputeInfo.dispute_raised = action;
      const blockUserInfo = await rawQueriesDao.getBlockUser({ disputeId });

      if (!blockUserInfo) {
        responseObject.code = responseCode.SOMETHING_WENT_WRONG;
        responseObject.message = responseMessage[responseCode.DATA_NOT_FOUND];
        return responseObject
      }
      logger.info(blockUserInfo,"blockUserInfo...")
      const userProfileRemark = {};
      let userId = parseInt(blockUserInfo["user_id"]);
      userProfileRemark["userId"] = userId;
      userProfileRemark["author"] = adminName || "";
      userProfileRemark["reason"]=disputeRemarks;
      userProfileRemark["desiredStatus"] ='';
      userProfileRemark["addedOn"] = moment().format('YYYY-MM-DD HH:mm:ss');
      userProfileRemark["linuxModifiedOn"] = parseInt(Date.now() / 1000);

      let actionRemark =disputeRemarks?disputeRemarks:"";
      // logger.info("==============this is action remark=====",actionRemark)
      
      if (action == 2) {
        if (blockUserInfo["block_type"] == 3) {
          actionRemark += "|Approval_Request";
          responseObject.message = responseMessage[responseCode.REQUEST_SEND_FOR_APPROVAL];
          disputeInfo["status"] = 4;
          //disputeInfo["dispute_raised"] = null;
        } else {
          actionRemark += "|Dispute_Accepted";
          responseObject.message =responseMessage[responseCode.DISPUTE_ACCEPTED_SUCCESSFULLY];
          disputeInfo["status"] = 0;
        }
      } else if (action == 3) {
        //=============================================================mmmm
        actionRemark += "|Dispute_Rejected";
        responseObject.message =responseMessage[responseCode.DISPUTE_ACCEPTED_SUCCESSFULLY];
        disputeInfo["status"] = 1;
      }
      disputeInfo["approved_by"]= params.adminName;
      disputeInfo["unblock_remarks"] =
        blockUserInfo["unblock_remarks"] +
        actionRemark +
        "|" +
        moment().format() +
        "</br>";
      //  logger.info(disputeInfo,"user approve/cancel data....")
      const userBlockUpdate = await rawQueriesDao.updateTable(
        "cp_user_block",
        disputeInfo,
        {
          "id =": disputeId,
        },"cardPlayPool"
      );
      if(userBlockUpdate)
            {
                if(blockUserInfo['dispute_raised'] == 1 && disputeInfo["status"] == 0 && blockUserInfo["block_type"] == 2)
                {
                   await updateUserBlockStatus(blockUserInfo["user_id"],"active");
                }       
      }
      userProfileRemark["remarks"] = actionRemark;
      // logger.info("==============this is action remark last=====",actionRemark)

      // insert.....
      await userProfileRemarks.insert(userProfileRemark);
      // await rawQueriesDao.updaetUserProfileRemarks(userProfileRemark);
    
      const user = await rawQueriesDao.getUserInfo(blockUserInfo["user_id"]);
      const userProfile = await rawQueriesDao.getUserProfile(
        blockUserInfo["user_id"]
      );
      
      // yaha ================
      if (action == 2 && blockUserInfo["block_type"] != 3) {
         await Util.post(constant.SEND_EMAIL, {
          userId: parseInt(user.user_id),
          devName: constant.BLOCK_DISPUTE_ACCEPT_EMAIL,
          email: user.email,
          templateData: {
            USERNAME: user.user_name,
            REFID: disputeId,
          },
        });
        
        await Util.post(constant.SEND_SMS, {
          userId: parseInt(user.user_id),
          devName: constant.BLOCK_DISPUTE_ACCEPT_SMS,
          mobile: userProfile.mobile,
          templateData: {
            USERNAME: user.user_name,
            REFID: disputeId,
          },
        });
        
      }

      if (action == 3) {
         await Util.post(constant.SEND_EMAIL, {
          userId: parseInt(user.user_id),
          devName: constant.BLOCK_DISPUTE_REJECT_EMAIL,
          email: user.email,
          templateData: {
            USERNAME: user.user_name,
            REFID: disputeId,
          },
        });
       
       await Util.post(constant.SEND_SMS, {
          userId: parseInt(user.user_id),
          devName: constant.BLOCK_DISPUTE_REJECT_SMS,
          mobile: userProfile.mobile,
          templateData: {
            USERNAME: user.user_name,
            REFID: disputeId,
          },
        });
        
      }
      
      responseObject.code = responseCode.SUCCESS;
      responseObject.data ={};
    } catch (error) {
      throw error;
    }
    return responseObject;
  }
}
module.exports = new DisputeRaisedServices();
