"use strict";
const {
    user_base_url,
    bonus_base_url,
    communication_base_url,
    redeem_base_url,
    transaction_base_url,
    game_base_url,
    segment_base_url,
    webengage,
    website_base_url,
    location_base_url,
    liveApiUrl,
    freeApiUrl,
    admin_base_url,
    raf_base_url,
    analytics_base_url,
    calling_base_url,
    gauss_common_base_url,
    purchase_base_url,
    pokerservice_api_base_url,
    gameToken,
    base_host,
    report_base_url,
} = require('../../bin/config');

const EMAIL_TEMPLATE_ID = {
  BANK_APPROVE_MAIL: "bankDocApprovedMail",
  PAN_APPROVE_MAIL: "PanApprovalMail",
  PAN_PROFILE_NOT_MATCH: "PanProfileNotMatch",
  PAN_REJECT_REDEEM_CANCEL: "PanRejectRedeemCancelMail",
  PAN_REJECT_MAIL: "PanRejectMail",
  BANK_REJECT_REDEEM_CANCEL: "BankDocRejectRedeemCancelMail",
  BANK_REJECT_MAIL: "BankDocRejectMail",
  DELETE_USER_ACCOUNT_REQUEST: 'DELETE_USER_ACCOUNT_REQUEST',
  USER_ACCOUNT_DELETED: 'USER_ACCOUNT_DELETED',
  USER_ACCOUNT_REACTIVATION: 'USER_ACCOUNT_REACTIVATION'
};
module.exports = {
    communicationEvents : {
      'SEND_SMS':'sendSMS'
    },
    JAVA_RAF_URL: raf_base_url + "/admin/referralCodeCheck",
    GAME_GET_TOURNAMENT:game_base_url+ '/game/v1/game/ticket/getTournament',
    COMM_BASE_URL: communication_base_url,
    COMM_SERVER_SEND_SMS: communication_base_url + '/game/v1/communication/sendMobileOtp',
    COMM_SERVER_SEND_EMAIL: communication_base_url + '/game/v1/communication/sendEmailOtp',
    DOC_UPLOAD_EMAIL: communication_base_url + '/game/v1/communication/sendDocumentUploadMail',
    SEND_EMAIL: communication_base_url + '/game/v1/communication/sendEmail',
    NOTIFICATION_COUNT: analytics_base_url + '/notification/refreshContestNotifications',
    SEND_SMS: communication_base_url + '/game/v1/communication/sendSms',
    REDEEM_CANCEL: redeem_base_url + '/game/v1/redeem/cancel/all',
    BANK_INFO: redeem_base_url + '/game/v1/redeem/user/bank/info',
    DOC_INFO: redeem_base_url + '/game/v1/redeem/user/kyc/info',
    API_ADD_USER_BANKING_INFO: redeem_base_url + '/game/v1/redeem/user/bank/info/create',
    API_SET_INSTA_REDEEM_FLAG: redeem_base_url + '/game/v1/redeem/user/updateUserBuyChipsLimit',
    BONUS_GRANT_MOBILE_VERIFIED: bonus_base_url + '/game/v1/bonus/mobile',
    API_GRANT_REGISTRATION_BONUS: bonus_base_url + '/game/v1/bonus/registration',
    API_CREDIT_SIGNUP_BONUS: bonus_base_url + '/game/v1/bonus/bonusMaster/credit-signup-bonus',
    API_USER_GENERAL_INFO: user_base_url + '/game/v1/user/general-info',
    GET_SKIN_NAME: user_base_url + '/game/v1/user/getUserPlatforms',
    API_REAL_TO_VIP: transaction_base_url + '/game/v1/transaction/real-to-vip',
    API_CREATE_USER_GAME_SETTING: game_base_url + '/game/v1/game/userSettings',
    API_NUJ_SEGMENT: segment_base_url + '/game/v1/segmentation/webengage/game',
    API_TRANSACTION_FREEROLL: transaction_base_url + "/game/v1/transaction/freeroll/claim",
    GET_ADDRESS: location_base_url + "/game/v1/location/geoIp/getAddressByIp",
    GET_ADDRESS_WITH_BLOCK: location_base_url + "/game/v1/location/geoIp/block",
    GET_ADDRESS_WITH_LAT_LONG: location_base_url + "/game/v1/location/geoIp/getLocationByLatLong",
    API_USER_REGISTER_OTP: liveApiUrl + "/game/v1/user/register/send-otp",
    API_USER_REGISTER: liveApiUrl + "/game/v1/user/register",
    API_CHECK_LIVE_USER: liveApiUrl + "/game/v1/user/user/exists",
    API_USERNAME_UPDATE: liveApiUrl + "/game/v1/user/username/update/freeroll",
    API_USER_PROFILE_UPDATE: liveApiUrl + "/game/v1/user/profile/freeroll",
    API_STATUS_UPDATE: freeApiUrl + "/game/v1/user/updateFreeRollStatus",
    API_AVTAR_UPDATE: game_base_url + '/game/v1/game/update-user-avatar',
    API_SIGNUP_CALL: calling_base_url + '/calling/signup_call',
    AUDIT_TRAIL_LOG_API: website_base_url + "/game/v1/website/audit/trail",
    API_KYC_USER_INFO: gauss_common_base_url + "/game/v1/user-doc/kyc/info",
    API_KYC_USER_PAN_INFO: gauss_common_base_url + "/game/v1/user-doc/pan/info",
    API_KYC_USER_PAN_INFO_INTERNAL: gauss_common_base_url + "/game/v1/user-doc/pan/info/internal",
    API_KYC_USER_PAN_SEARCH_INTERNAL: gauss_common_base_url + "/game/v1/user-doc/pan/search/internal",
    API_SIGNUP_CODE_VALIDATE: bonus_base_url + '/game/v1/bonus/bonusMaster/signupCode/validate',
    API_USER_STW_SEGMENT: bonus_base_url + '/game/v1/bonus/stw/user/checkSegment',
    states: ["ASSAM", "ODISHA", "TELANGANA"],
    geoBlockValidity: 14400,
    onGeoBlockingFeature: true,
    FILE_PART_SIZE: 5242880,     // 5 mb
    uploadDir: '/home/lalit/Documents/doc/',
    imagePrefix: 'user_document',
    DOC_UPLOAD: 'DOCUMENT_UPLOAD',
    OTP_EMAIL_USER_ACTIVATION: 'OTP_EMAIL_USER_ACTIVATION',
    VERIFY_MOBILE_BONUS_CODE: "VERIFY_MOBILE",
    VERIFY_EMAIL_BONUS_CODE: "VERIFY_EMAIL",
    TEMP_PASS: 'TEMP_PASS',
    igame: 'igame',
    igame_LIVE: 'igameLIVE',
    igame_IN: 'igame.IN',
    igame_GAMES: 'igame_GAMES',
    LANDING_PAGE_TICKET : process.env.LANDING_TICKET,
    USER_BANK_DOCUMENT_APPROVED_EMAIL: 'USER_BANK_DOCUMENT_APPROVED_EMAIL',
    USER_BANK_DOCUMENT_APPROVED_SMS: 'USER_BANK_DOCUMENT_APPROVED_SMS',
    USER_BANK_DOCUMENT_REJECT_SMS: 'USER_BANK_DOCUMENT_REJECT_SMS',
    LANDING_PAGE_SIGNUPCALLING_EXCLUDE_REDIS_KEY: 'landing_page_exclude_signup_calling',
    WEBENGAGE_TOKEN : 'c501b237-5769-4c9a-8177-d2545c208308',
	  USER_RELEASE_UNIT_PERCENTAGE:1,// release unit multiplier
    USER_RELEASE_UNIT_PERCENTAGE_PRECISION:2,
    RESEND_OTP_TIME:2,
    OTP_RESEND_TIME_SEC: 120,
    WEBENAGE_ATTRIBUTE_CONTENT_TYPE : 'application/json',
    WEBENAGE_ATTRIBUTE_API_URL : 'https://api.webengage.com/v1/accounts/'+webengage.token+'/users',
    // uploadDir : '../data/users/doc/',
    MSG_FREEROLL_GRANT : '%s %s Chips Credited!',
    EMAIL_PARAM_TEXT:"email",
    MOBILE_P_PARAM_TEXT:"mobilePrimary",
    USERID_PARAM_TEXT:"userId",
    MOBILE_A_PARAM_TEXT:"mobileAlternative",
    PAM_PARAM_TEXT:"pan",
    USERNAME_PARAM_TEXT:"userName",
    DISPUTE_RAISE_SMS_TEMPLATE_NAME : 'DISPUTE_RAISE_SMS_TEMPLATE',
    DISPUTE_RAISE_EMAIL_TEMPLATE_NAME : 'DISPUTE_RAISE_EMAIL_TEMPLATE',
    BLOCK_DISPUTE_ACCEPT_EMAIL: 'BLOCK_DISPUTE_ACCEPT_EMAIL',
    BLOCK_DISPUTE_ACCEPT_SMS: 'BLOCK_DISPUTE_ACCEPT_SMS',
    BLOCK_DISPUTE_REJECT_EMAIL: 'BLOCK_DISPUTE_REJECT_EMAIL',
    BLOCK_DISPUTE_REJECT_SMS: 'BLOCK_DISPUTE_REJECT_SMS',
    SUSPECTED_USER_EMAIL : 'SUSPECTED_USER_EMAIL',
    PERMANENT_UNBLOCK_EMAIL: 'PERMANENT_UNBLOCK_EMAIL',
    PERMANENT_UNBLOCK_SMS: 'PERMANENT_UNBLOCK_SMS',
    USER_REQUESTED_BLOCK_EMAIL: 'USER_REQUESTED_BLOCK_EMAIL',
    USER_REQUESTED_BLOCK_SMS: 'USER_REQUESTED_BLOCK_SMS',
    FIXED_BLOCK_SMS: 'FIXED_BLOCK_SMS',
    FIXED_BLOCK_EMAIL: 'FIXED_BLOCK_EMAIL',
    DPT_NRI_REGISTER_TEMPLATE_NAME: 'DPT_NRI_REGISTER',
    DUPLICATE_USER_CHECK_LIMIT : 4,
    DUPLICATE_USER_DEVICE_ID_CHECK_LIMIT: 3,
    MAX_SIGNUP_ALLOWED_WITH_IB_CR: 99999,
    MAX_SIGNUP_ALLOWED: 9999999999,
    DUPLICATE_USER_BROWSER_DEVICE_ID_CHECK_LIMIT: 6,
    ADMIN_TOKEN_VALIDATE: admin_base_url + '/game/v1/admin/token/validate',
    BANK_ACCOUNT_VERIFICATION_URL:'https://www.truthscreen.com/BankAccountVerificationApi',
    PAN_VERIFIACTION_URL:'https://www.truthscreen.com/api/v2.2/idsearch',
    USER_PENDING_REDEEM_URL:redeem_base_url+'/game/v1/redeem/userRedeem',
    REDEEM_CANCEL_URL:redeem_base_url + '/game/v1/redeem/cancelAllRedeemBankDocReject',
    TruthScreenUserName:'production@igamepoker.com',
    RAF_API_URL: raf_base_url + '/RAFCompliance/RAFData',
    RAF_AUTH_KEY:'54321',
    BANK_DOC_TYPE:92,
    PAN_DOC_TYPE:2,
    NAME_PREFIX_ARRAY:['Shri','shri','Mr','mr','Mrs','mrs','Miss','miss','Smt','smt'],
    TruthScreenPassword:'igame@123',
    EMAIL_TEMPLATE_ID,
    CHIP_TYPE:['VIP','VIP_IB','VIP_TB','Freeroll','payoff_bonus','VIP_LB','VIP_IB_WIN'],
    BANK_CRON_TIME: 1,//hours
    PAN_CRON_TIME: 1,//hours
    POST_METHOD: "POST",
    igame_APP_PLATFORM : [
        
    ],
    GET_PURCHASE_HISTORY_URL:purchase_base_url+'/game/v1/purchase/history1',
    GET_WITHDRAW_HISTORY_URL:redeem_base_url+'/game/v1/redeem/withdrawalHistory1',
    TIMEOUT : 5000,
    BASE_URL:user_base_url,
    SHORTEN_URL:website_base_url+"/game/v1/website/shortLink",
    FEEDBACK_DEV_NAME:'FeedbackLink',
    ADDA_HOST: base_host,
    gameToken : gameToken,
    JAVA_API_HOST: pokerservice_api_base_url + '/FinanceService/redeemController/withdrawalInfoByAdmin',
    changeUserNameTemplate : 'ChangeUsername',
    DISPUTE_REQUEST_API_PATH: "/game/v1/user/dispute-request-approve",
    APPROVE_BLOCK_USER_API: "/game/v1/user/approve-block-user",
    USER_SEGEMENT_API : segment_base_url + '/game/v1/segmentation/user-segment/info',
    XAMRIN_EXCLUDE_USER_SEGMENT : [3378],
    MESSAGE_VARIANTS:{
      sms_types:{
        "updatePassword":"UPDATE_PASSWORD",
        "register":"WELCOME_MSG"
      },
      devName:"IGAMING",
    },

    RABBIT_EXCHANGE_CONFIG: {
        exchangeName: "ms_user_exchange",
        exchangeType: "headers",
        bindings: [
          {
            queueName:"message_communication",
            headers :{
              "eventName":"sendSms"
            }
          },
          {
            queueName: "ms_redeem",
            headers: {
              'eventName': 'USER_BLOCK_UNBLOCK',
              'x-match': 'any',
            }
          },
          {
            queueName: "ms_purchase",
            headers: {
              'eventName': 'USER_BLOCK_UNBLOCK',
              'x-match': 'any',
            }
          },
          {
            queueName: "ms_seneca",
            headers: {
              'eventName': 'DELETE_ACCOUNT_REQUEST',
              'x-match': 'any',
            }
          },
          {
            queueName: "ms_seneca",
            headers: {
              'eventName': 'UPDATE_WEBENGAGE_ATTRIBUTES',
              'x-match': 'any',
            }
          },
          {
            queueName: "ms_redeem",
            headers: {
              'eventName': 'delete_wallet_expiry',
              'x-match': 'any',
            }
          },
          {
            queueName: "ms_communication",
            headers: {
              'eventName': 'sendToSlack',
              'x-match': 'any',
            } 
          },
          {
            queueName: "ms_seneca",
            headers: {
              'eventName': 'APPSFLYER_SIGN_UP_REQUEST',
              'x-match': 'any',
            }
          },
          {
            queueName: "node_update",
            headers: {
              'eventName': 'APXOR_ATTR',
              'x-match': 'any',
            } 
          }
        ]
      },
    SYSTEM_PROPERTY_URL: website_base_url + '/game/v1/website/getpropertyListByPropName',
    SYSTEM_PROPERTY_KEY: 'systemProperty',
    SYSTEM_PROPERTIES:{
      BYPASSED_MOBILES_FROM_RESTRICTION: 'bypassedMobilesFromRegRestriction' ,
      BYPASSED_IPS_FROM_RESTRICTION: 'bypassedIpsFromRestriction' ,
      BYPASSED_SOURCE_FROM_RESTRICTION: 'bypassedSourceFromRestriction',
      BLOCKED_DOMAIN: 'blocked_domain'
    },
    MAX_DELETE_USER_ACCOUNT_TIME: 180,
    MAX_DELETE_REVERT_TIME: 180,
    NRI_SOURCE_NAME: "deltin_panel_direct_entry",
    MAX_RATING_SKIP_COUNT: 3,
    DELTIN_APP_URL: website_base_url+ "/deltin-app/#/main",
    RABBITMQ_RECONNECTION_TIMEOUT: 5000,
    RABBITMQ_RECONNECTION_RETRYCOUNT: 200,
    API_KYC_USER_STATUS: gauss_common_base_url + "/game/v1/user-doc/kyc/status",
    GET_ADMIN_ROLES: admin_base_url + '/game/v1/admin/getAdminRoles',
    GET_OLD_USERNAME_INFO:report_base_url+'/game/v1/report/get-old-username-info',
    LANDING_PAGES : process.env.LANDING_PAGES.split(",")
   
}
