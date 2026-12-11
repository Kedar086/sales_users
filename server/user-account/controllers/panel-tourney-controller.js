"use strict";
const services = require("../services/panel-tourney-services");
const Util = require("../../utils/utils");
const logger = require("../../utils/logger").logger;
const path = require("path");
const responseCode = require('../../utils/response-code');

//============================= Set Cron Controller=============================                 
// Description: To set new Cron / To add new Cron 
// Database: cardPlay
// Table Name: cp_custom_data
//==============================================================================
const setCronController = async (req, res) => {
    let responseObject = {};
    try {
        let data = await services.setCronService(req.body);
        responseObject = Util.response(
            data.code,
            data.data,
            data.message
        );

    } catch (error) {
        responseObject.code = responseCode.SOME_INTERNAL_ERROR;
        logger.error({
            err: error,
            methodName: "setCronController",
            fileName: path.basename(__filename),
        });
    }
    return res.json(responseObject);
};

//============================= List Of Active Tickets=============================                 
// Description:      To get list of Active Tickets 
//===============================================================================

const listOfActiveTickets = async (req, res) => {
    let responseObject = {};
    try {
        let data = await services.listOfActiveTicketsService();
        responseObject = Util.response(
            data.code,
            data.data,
            data.message
        );
        responseObject.status = data.status;
    } catch (error) {
        responseObject.code = responseCode.SOME_INTERNAL_ERROR;
        logger.error({
            err: error,
            methodName: "listOfActiveTickets",
            fileName: path.basename(__filename),
        });
    }
    return res.json(responseObject);
};


//=============================List Of Cron Controller=============================                 
// Description: To get list of Cron, It will fetch data from cp_custom_data
// and return based on name like auto_reg_tourney_% and linux_added_on =currentTime
// Database: cardPlay
// Table Name: cp_custom_data
//=================================================================================

const listOfCronController = async (req, res) => {
    let responseObject = {};
    try {
        let data = await services.listOfCronService();
        responseObject = Util.response(
            data.code,
            data.data,
            data.message
        );
        responseObject.status = data.status;
    } catch (error) {
        responseObject.code = responseCode.SOME_INTERNAL_ERROR;
        logger.error({
            err: error,
            methodName: "listOfCronController",
            fileName: path.basename(__filename),
        });
    }
    return res.json(responseObject);
};



//============================= EDIT Cron Controller =============================                 
// Description: It will use to Edit scheduled cron.
// Database: cardPlay
// Table Name: cp_custom_data
//=================================================================================

const editCronController = async (req, res) => {
    let responseObject = {};
    try {

        let data = await services.editCronService(req.query.id);
        responseObject = Util.response(
            data.code,
            data.data,
            data.message
        );
    } catch (error) {
        responseObject.code = responseCode.SOME_INTERNAL_ERROR;
        logger.error({
            err: error,
            methodName: "editCronController",
            fileName: path.basename(__filename),
        });
    }
    return res.json(responseObject);
};

//============================= UPDATE CronController =============================                 
// Description: It will use to Edit scheduled cron.
// Database: cardPlay
// Table Name: cp_custom_data
//=================================================================================

const updateCronController = async (req, res) => {
    let responseObject = {};
    try {
        const params = req.query;
        let data = await services.updateCronService(params);
        responseObject = Util.response(
            data.code,
            data.data,
            data.message
        );
    } catch (error) {
        responseObject.code = responseCode.SOME_INTERNAL_ERROR;
        logger.error({
            err: error,
            methodName: "updateCronController",
            fileName: path.basename(__filename),
        });
    }
    return res.json(responseObject);
};


//============================= Delete Cron Controller =============================                 
// Description: It will use to delete scheduled cron.
// Database: cardPlay
// Table Name: cp_custom_data
// It will take id in params and based on Id It will remove the records from cp_custom_data table.
// It will remove records form cp_custom_data by using id;
//=================================================================================

const deleteCronController = async (req, res) => {
    let responseObject = {};
    try {

        let data = await services.deleteCronService(req.query.id);
        responseObject = Util.response(
            data.code,
            data.data,
            data.message
        );
    } catch (error) {
        responseObject.code = responseCode.SOME_INTERNAL_ERROR;
        logger.error({
            err: error,
            methodName: "deleteCronController",
            fileName: path.basename(__filename),
        });
    }
    return res.json(responseObject);
};


module.exports = { setCronController,  editCronController, updateCronController,listOfActiveTickets, listOfCronController, deleteCronController,};