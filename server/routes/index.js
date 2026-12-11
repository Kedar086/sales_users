'use strict';
/**
 * Created by lalit on 30/4/2019.
 */

const UsersAccount = require('../user-account');
const UsersHistory = require('../user-history');
const UsersMaster = require('../user-master');
const Campaign = require('../campaign');
const Token = require('../token');
const ClaimChips = require('../claim-chips');
const unsubscribe = require('../unsubscribe');
const feedback = require('../feedback')
const auditLog = require('../middleware/audit-trail-logs')({area : 'node.user'})
const healthCheckController = require("../health-check/controllers") 
require("../consumer/user_consumer");
const chatBot = require("../chat-bot");
const complaince = require("../complaince")

module.exports = function(app) {
    // app.use(auditLog)
    app.use('/game/v1/user',UsersAccount);
    app.use('/game/v1/user',UsersMaster);
    app.use('/game/v1/user/history', UsersHistory);
    app.use('/game/v1/user/token', Token);
    app.use('/game/v1/user', Campaign);
    app.use('/game/v1/user/unsubscribe',unsubscribe);
    app.use('/game/v1/user/feedback',feedback);
    app.use('/game/v1/user/health_check', healthCheckController.healthCheck);
   

    app.get("/game/v1/user/server_time", function (req, res, next) {
        res.json({serverTime: "Server time in user's ms is " + Date.now()});
    })

    app.use('/game/v1/user/claim',ClaimChips);
    app.use('/game/v1/user/chat_bot',chatBot);
    app.use('/game/v1/user/complaince',complaince);
};
