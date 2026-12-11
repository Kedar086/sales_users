"use strict";
const { cardPlayPool } = require("../../utils/db-connection");
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const moment = require("moment");
const raw = require('../dao-manager/raw-queries-dao')
const responseCode = require('../../utils/response-code');
const responseMessage = require('../../utils/response-message')
const customDataDao = require('../dao-manager/custom-data-dao');


const setCronService = async (params) => {
    let responseObject = Util.responseFormat();
    try {
        // cronDate, ticketName,priority==> mandatory
        let { cronDate, hours, minutes, ticketName, priority } = params;
        if (!hours) {
            hours = 0;
        }
        if (!minutes) {
            minutes = 0;
        }
        let error = await validateScheduledInfo(params)
        let cronTime = moment().unix();
        // let cronTime=1670956200;
        if (Object.keys(error).length != 0) {
            logger.info(error)
            return Util.response(responseCode.INVALID_REQUEST_PARAMS, {}, Object.values(error)[0]);
        }
        else {
            let getCronDetails = await raw.getCronDetails(cronTime)
            logger.info(getCronDetails)
            let cronDateTime = moment((cronDate + " " + hours + ":" + minutes + ":00")).unix();
            getCronDetails.forEach(detail => {
                let scheduled_tkt_name = detail['name'].replace('auto_reg_tourney_', '');

                if ((detail['linuxAddedOn'] == cronDateTime) && (scheduled_tkt_name == ticketName)) {
                    error['ticket_err'] = responseMessage[responseCode.CRON_ALREADY_SCHEDULED_FOR_THIS_TICKET_AT_SAME_DATETIME]
                }
                else if ((detail['linuxAddedOn'] == cronDateTime) && (priority == detail['data']))
                    error['priority_err'] = responseMessage[responseCode.CRON_ALREADY_SCHEDULED_AT_THIS_PRIORITY_AT_THE_SAME_TIME]
            });

            if (Object.keys(error).length != 0) {
                return Util.response(responseCode.INVALID_REQUEST_PARAMS, {}, Object.values(error)[0]);
            } else {
                let insert_data = {
                    name: `auto_reg_tourney_${ticketName}`,
                    data: priority,
                    linuxAddedOn: cronDateTime,
                    linuxModifiedOn: cronTime
                }
                // inserting data into cp_custom_data
                let insertedData = await customDataDao.insert(insert_data);
                logger.info(insertedData)
                responseObject = Util.response(responseCode.SUCCESS, insertedData, responseMessage[responseCode.SUCCESS])
            }
        }
    } catch (error) {
        throw error;
    }
    return responseObject;
}


const deleteCronService = async (id) => {
    let responseObject = Util.responseFormat();
    try {
        let msg = await customDataDao.delete({ id });
        if (msg.affectedRows == 1) {
            responseObject = Util.responseFormat(responseCode.SUCCESS, {}, responseMessage[responseCode.SUCCESS])
        }
    } catch (error) {
        throw error;
    }
    return responseObject
}

const updateCronService = async (params) => {
    let responseObject = Util.responseFormat();
    try {
        let { id, cronDate, hours, minutes, ticketName, priority } = params;
        if (!hours) {
            hours = 0;
        }
        if (!minutes) {
            minutes = 0;
        }
        let error = await validateScheduledInfo(params)
        let cronTime = moment().unix(); // current time 
        if (Object.keys(error).length != 0) {
            return Util.response(responseCode.INVALID_REQUEST_PARAMS, {}, Object.values(error)[0]);
        }
        else {
            let getCronDetails = await raw.getCronDetails(cronTime)

            let cronDateTime = moment((cronDate + " " + hours + ":" + minutes + ":00")).unix();
            getCronDetails.forEach(detail => {
                let scheduled_tkt_name = detail['name'].replace('auto_reg_tourney_', '');
                if (detail['linuxAddedOn'] == cronDateTime && scheduled_tkt_name == ticketName) {
                    error['ticket_err'] = responseMessage[responseCode.CRON_ALREADY_SCHEDULED_FOR_THIS_TICKET_AT_SAME_DATETIME]
                }
                else if (detail['linuxAddedOn'] == cronDateTime && priority == detail['data'])
                    error['priority_err'] = responseMessage[responseCode.CRON_ALREADY_SCHEDULED_AT_THIS_PRIORITY_AT_THE_SAME_TIME]
            });

            if (Object.keys(error).length != 0) {
                return Util.response(responseCode.INVALID_REQUEST_PARAMS, {}, Object.values(error)[0]);
            } else {
                let insertData = {
                    name: `auto_reg_tourney_${ticketName}`,
                    data: priority,
                    linuxAddedOn: cronDateTime,
                    linuxModifiedOn: cronTime
                }
                // it will insert new updated data
                let insertedData = await customDataDao.update({ id }, insertData);
                logger.info(insertedData)
                responseObject = Util.response(responseCode.SUCCESS, {}, responseMessage[responseCode.SUCCESS])
            }
        }
    } catch (error) {
        throw error;
    }
    return responseObject
}

const listOfActiveTicketsService = async () => {
    let responseObject = Util.responseFormat();
    try {
        let currentTime = moment().format('Y-m-d H:m:s');
        let getListOfActiveTickets = await raw.getListOfActiveTickets(currentTime);
        responseObject.code = responseCode.SUCCESS;
        responseObject.data = getListOfActiveTickets;
        logger.info(getListOfActiveTickets)
    } catch (error) {
        throw error;
    }
    return responseObject

}
const listOfCronService = async (id) => {
    let responseObject = Util.responseFormat();
    try {
        let cronTime = moment().unix();
        // let cronTime = 1670956200;
        let getCronDetails = await raw.getCronDetails(cronTime);
        logger.info("Cron Details : ", getCronDetails)
        getCronDetails.forEach(element => {
            let time = element.linuxAddedOn
            element.linuxAddedOn = moment.unix(time).format('D MMM Y / H:m');
        });

        let columns = [
            { header: "Ticket Name", key: "name", type: 'string', isVisible: true },
            { header: "DATE / TIME", key: "linuxAddedOn", type: 'string', isVisible: true },
            { header: "TICKET PRIORITY", key: "data", type: 'number', isVisible: true },
            {
                header: "Action", type: 'action', isVisible: true,
                data: [
                    { name: 'EDIT', dialog: 'popup', url: 'user/tourneyAutoRegistration?msg=succ#' },
                    { name: 'DELETE', dialog: 'popup', url: 'user/tourneyAutoRegistration?msg=del_succ' }

                ]
            }

        ];
        const list = getCronDetails;
        logger.info("list : ", list)
        responseObject.data.columns = columns;
        responseObject.data.list = list;

    } catch (error) {
        throw error;
    }
    return responseObject

}


const validateScheduledInfo = async (params) => {
    try {
        let error = {};
        let { cronDate, hours, minutes, ticketName, priority } = params;
        if (!hours) {
            hours = 0;
        }
        if (!minutes) {
            minutes = 0;
        }
        // let exp_date = (cronDate + " " + hours + ":" + minutes + ":00");
        let exp_date = moment().format('Y-m-d H:m:s');

        if (ticketName == '' || !ticketName) {
            error["ticket_name"] = responseMessage[responseCode.TICKET_NAME_IS_REQUIRED]
        }

        else if ((cronDate) == '' || !cronDate) {
            error['cron_date_err'] = responseMessage[responseCode.DATE_IS_REQUIRED]
        }

        else if (moment((cronDate + " " + hours + ":" + minutes + ":00")).unix() <= 0) {
            error['hour_err'] = responseMessage[responseCode.PLEASE_SELECT_HOURS_AND_MINUTES]
        } else if (moment((cronDate + " " + hours + ":" + minutes + ":00")).unix() < moment().unix()) {
            error['hour_err'] = responseMessage[responseCode.PLEASE_SELECT_FUTURE_HOURS_AND_MINUTES]
        }
        else if ((priority == '' || priority) <= 0 || !priority) {
            error['priority_err'] = responseMessage[responseCode.PRIORITY_IS_REQUIRED]
        }
        else if (!await raw.isValidTicketName(exp_date, ticketName)) {
            error['params'] = responseMessage[responseCode.INVALID_TICKET_NAME]
        }
        logger.info(error)
        return error;
    } catch (error) {
        throw error;
    }

}


const editCronService = async (id) => {
    let responseObject = Util.responseFormat();
    try {
        let cronInfo = await raw.getCronInfoForEdit(id);
        logger.info("cronInfo: ", cronInfo)
        let scheduled_cron_details = cronInfo[0];
        scheduled_cron_details['ticketName'] = scheduled_cron_details['name'].replace('auto_reg_tourney_', '')
        scheduled_cron_details['cronDate'] = moment.unix(scheduled_cron_details['linuxAddedOn']).format('DD-MM-YYYY');
        scheduled_cron_details['hours'] = moment.unix(scheduled_cron_details['linuxAddedOn']).format('H');
        scheduled_cron_details['minutes'] = moment.unix(scheduled_cron_details['linuxAddedOn']).format('m');
        scheduled_cron_details['priority'] = scheduled_cron_details['data'];
        logger.info(scheduled_cron_details)
        responseObject = Util.response(responseCode.SUCCESS, scheduled_cron_details, responseMessage[responseCode.SUCCESS])

    } catch (error) {
        throw error;
    }
    return responseObject
}





module.exports = { setCronService, validateScheduledInfo, deleteCronService, listOfActiveTicketsService, editCronService, updateCronService, listOfCronService }