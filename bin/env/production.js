"use strict";

module.exports = {
    rabbitmqLogs: {
        username: process.env.RABBITMQLOGS_USERNAME,
        password: process.env.RABBITMQLOGS_PASSWORD,
        hostname: process.env.RABBITMQLOGS_HOST,
        port: process.env.RABBITMQLOGS_PORT || 5672,
        protocol: process.env.RABBITMQLOGS_PROTOCOL || 'amqp'
    },
    allowedDomains: process.env.ALLOWED_DOMAINS,
    methods: process.env.METHODS,
    allowedHeaders: process.env.ALLOWED_HEADERS,
    preflightContinue: (process.env.PREFLIGHT_CONTINUE == 'YES'),
    PORT: process.env.PORT ||3006,
    isSwaggerAPI: (process.env.SWAGGER_API == 'YES') || false,
    //mysql connection settings
    cardplayDb: {
        host: process.env.MYSQL_HOST,
        user: process.env.MYSQL_USERNAME,
        password: process.env.MYSQL_PASSWORD,
        database: process.env.MYSQL_DB,
        connectionLimit: 100, //important
        logging: (process.env.MYSQL_LOGGING == 'YES') || false,
        debug: (process.env.MYSQL_DEBUG == 'YES') || false
    },
    cardplayPokerDb: {
        host: process.env.MYSQL_POKER_HOST,
        user: process.env.MYSQL_POKER_USERNAME,
        password: process.env.MYSQL_POKER_PASSWORD,
        database: process.env.MYSQL_POKER_DB,
        connectionLimit: 100, //important
        logging: (process.env.MYSQL_POKER_LOGGING == 'YES') || false,
        debug: (process.env.MYSQL_POKER_DEBUG == 'YES') || false
    },
    session: {
        maxAge: 1200000,
        tokenValidaty: 604800, // 7 day
        tokenAuthPrefix: 'u:',
        SECRET: 'notify',
        sfsTokenAuthPrefix: 'st_'
    },
    communication_base_url: process.env.COMMUNICATION_API_HOST ,
    bonus_base_url: process.env.BONUS_API_HOST ,
    user_base_url:  process.env.USER_API_HOST ,
    redeem_base_url:  process.env.REDEEM_API_HOST ,
    transaction_base_url:  process.env.TRANSACTION_API_HOST ,
    game_base_url:  process.env.GAME_API_HOST ,
    segment_base_url:  process.env.SEGMENTATION_API_HOST ,
    website_base_url: process.env.WEBSITE_API_HOST ,
    location_base_url: process.env.LOCATION_API_HOST ,
	liveApiUrl:  'http://ninja.igame.biz',
    appCode:process.env.APP_CODE,
    freeApiUrl: process.env.FREEMIUM_SERVER_URL ,        // todo check here  http://125.63.70.74
    admin_base_url: process.env.ADMIN_API_HOST ,
	raf_base_url: process.env.RAF_BASE_URL,
    analytics_base_url: process.env.ANALYTIC_BASE_URL,
    gauss_common_base_url: process.env.GAUSS_COMMON_HOST,
    purchase_base_url:process.env.PURCHASE_API_HOST,
    pokerservice_api_base_url: process.env.JAVA_API_HOST,
    gameToken: process.env.GAME_TOKEN,
    base_host: process.env.BASE_HOST,
    report_base_url:process.env.REPORT_API_HOST,
    geoMMDBpath: {
        path: process.env.GEO_MMDB_PATH
    },
    redis: {
        host: process.env.REDIS_HOST,
        port: '6379'
    },
    apiRedis: {
        host: process.env.API_REDIS_HOST,
        port: '6379'
    },
    s3BucketCredentials: {
        "bucket": process.env.S3_BUCKET_NAME,
        "accessKeyId": process.env.S3_BUCKET_ACCESS_KEY,
        "secretAccessKey": process.env.S3_BUCKET_SECRET_KEY,
        "s3URL": process.env.S3_BUCKET_URL,
    },
    imageUpload: {
        S3Bucket: {
            status: 'ACTIVE'
        }
    },
    serverAuth: {
        accessKey: process.env.ACCESS_KEY,
        admin_key: process.env.ADMIN_KEY,
        gateway_key: process.env.GATEWAY_KEY,
        admin_id: process.env.ADMIN_KEY,
    },
    marketingAutomation: 2,
    GAMOOGA_IDENTIFIER_URL: 'http://js1dc10.gamooga.com/id/?c=b2b30645-d87b-48ed-b149-8c7a0dfcde90',
    mongoUrl: process.env.MONGO_URL_USER_DETAILS,
	mongoPokerDbUrl: process.env.MONGO_URL_POKER_DATA,
    rabbitmqStatus:1,
    rabbitmq: {
        username: process.env.RABBITMQ_USERNAME,
        password: process.env.RABBITMQ_PASSWORD,
        hostname: process.env.RABBITMQ_HOST,
        port: process.env.RABBITMQ_PORT || 5672,
        protocol: process.env.RABBITMQ_PROTOCOL || 'amqp'
    },
    claimChips : {
        max_reload_chips : 200000,
        reloadChipType : "Practice",
        botsAllowedIpv4: ["127.0.0.1", "61.8.135.150", "122.176.101.91", "103.21.244.0/22", "192.168.1.0/24"],
        botsAllowedIpv6: ["::/0", "::/128", "::1/128", "::ffff:0:0/96", "::ffff:0:0:0/96", "64:ff9b::/96", "100::/64", "2001::/32", "2001:20::/28", "2001:db8::/32", "2002::/16", "fc00::/7", "fe80::/10", "ff00::/8"]
    },
	webengage :{
        token : process.env.WEBENGAGE_TOKEN,
        authorization_key : 'Bearer '+process.env.WEBENGAGE_KEY
     },
    gamoogaStatus: 1,
    redisTimeOut: 60, //in sec,
    apiTimeout: 30 * 1000, //in seconds
    paymentAdminEmail: ['ops@igame.com', 'avengers@silveredge,in', 'govind.yadav@silveredge,in'],
    testMobileUsers: ['9728430493', '9910457819','9582635136','9958912249','7838323383','9582223039','7834825148','9911157063', '9899796970', '9910457819', '8884800941', '9728430493','8130515635','9582028010','9717781896','7838771237', '7838771236','9910326336','7206448255','9728430493','9999906825','9953915007','8588853037'],
    deviceIdSupportedClients: ['monopoker-cash', 'monopoker-ios', 'monopoker-cash-phone', 'monopoker-cash-tab', 'ngxpokerAndroid','ngxpokerIos'], // android and ios devices.
    deviceIdSupportedBrowser: ['web_desktop', 'web_mobile'], // browser devices.
    isFreemiumApp: false,
    freerollChips: 120000,
    MAX_USER_REGISTER: 100,
    gaussToken:"1234567890qwertyuiop",
    allowedAttempt: {
        FORGOT_PASSWORD_VERIFY_OTP: 5,
        FORGOT_PASSWORD_SEND_OTP: 5,
        LOGIN_PASSWORD_DETECT:5,
        REGISTER_SEND_OTP: 5,
        REGISTER: 5,
        MOBILE_VERIFY_OTP: 5,
        EMAIL_VERIFY_OTP: 5,
        LOGIN_SEND_OTP: 5,
        EMAIL_SEND_OTP: 5,
        MOBILE_SEND_OTP: 5,
        SEND_OTP : 5,
        REGISTER_SEND_OTP_LIFE_TIME: 50,
        RG_SEND_OTP: 5,
        COMMON_SEND_OTP: 5
    }, 
    timeToBlock: {
        FORGOT_PASSWORD_VERIFY_OTP: 5,  // in minutes
        FORGOT_PASSWORD_SEND_OTP: 5,  // in minutes
        REGISTER: 5,  // in minutes
        LOGIN_SEND_OTP: 5,  // in minutes
        EMAIL_SEND_OTP: 5,  // in minutes
        MOBILE_SEND_OTP: 5,  // in minutes
        MOBILE_VERIFY_OTP: 5,  // in minutes
        EMAIL_VERIFY_OTP: 5,  // in minutes
        LOGIN_PASSWORD_DETECT:5, // in minutes
        REGISTER_SEND_OTP: 5,        // in seconds(1 hours)  -- hours
        SEND_OTP : 5,
        RG_SEND_OTP: 5,
        COMMON_SEND_OTP: 5
      },
    calling_base_url: process.env.GAUSS_COMMON_HOST,
    POKER_KEY_KYC: process.env.POKER_KEY_KYC,
    slackAlertType: process.env.SLACK_ALERT_TYPE,
    GATEWAY_KEY :process.env.GATEWAY_KEY
};
