"use strict";
const logger = require("../../utils/logger").logger;
const Util = require("../../utils/utils");
const path = require("path");
const { rawQueriesDao } = require("../dao-manager");
const responseCode = require("../../utils/response-code");
const responseMessage = require("../../utils/response-message");
const MessagePublisher = require("../../utils/message_publisher");
const config = require('../../../bin/config');

const screenNameChange = async ({
    oldScreenName,
    newScreenName,
    reason,
    adminId,
    adminName,
    userId,
    isUserRequest = false
}) => {
    let response = Util.responseFormat();
    try {
        let adminName = await rawQueriesDao.getAdminName(userId);
        console.log(adminName);

        // if (newScreenName.length > 10) {
        //     throw new Error("Screen name length can not be Greater than 10.");
        // }

        if (!isNaN(Number(newScreenName)))
            throw new Error("Screen name can not be an integer.");

        // Fetching user details
        const user = await rawQueriesDao.getUserInfo(userId)
        if (!user) throw new Error("User not found");

        // Checking if the user is an internal user

        const isInternalUser = await rawQueriesDao.checkInternalUser(user.user_name);
        if (isInternalUser.length > 0)
            throw new Error("Internal user are not allowed to change ScreenName");

        // Checking if the screen name change request already exists
        const reqExist = await rawQueriesDao.usernameHistoryCheck(user.user_id)
        if (reqExist.length > 0) throw new Error("Screen name Request already exist");

        // Checking if the new screen name already exists
        const screenNameExist = await rawQueriesDao.newScreenNameExistCheck(newScreenName)
        if (screenNameExist) {
            if (isUserRequest) {
                // with that send 5 suggestions
                let suggestedScreenNames = await suggestScreenNames(newScreenName);
                response = Util.response(responseCode.SCREENNAME_ALREADY_EXIST, suggestedScreenNames);
            }
            else {
                response = Util.response(responseCode.DUPLICATE_USER_NAME);
            }
            return response;
        }


        if (isUserRequest) {
            let lastdateChange = await rawQueriesDao.getLastDateScreenNameChange(userId);
            let convDate = new Date(lastdateChange * 1000);
            let curDate = new Date();

            let checkWithDate = curDate.getFullYear() > convDate.getFullYear() && curDate.getMonth() >= convDate.getMonth() && curDate.getDate() > convDate.getDate();
            let checkWithoutdate = curDate.getFullYear() > convDate.getFullYear() && curDate.getMonth() > convDate.getMonth();

            console.log(checkWithDate);
            console.log(checkWithoutdate);


            let screenNameChangeCount = await rawQueriesDao.getScreenNameChangeCount(userId);
            if (screenNameChangeCount == 0 || checkWithDate || checkWithoutdate) {
                // Adding ScreenName change request
                await rawQueriesDao.insertSuccessfulScreenNameChangeRequest(user, newScreenName, adminName, reason)
                // update ScreenName
                let reqHistory = {
                    requested_screenname: newScreenName,
                    user_id: userId
                }
                let updateRes = await rawQueriesDao.updateApprovedScreenName(reqHistory)

                if (updateRes.affectedRows) {
                    // update ScreenName ChangeCount in cp_user_profile table
                    await rawQueriesDao.updateScreenNameChangeCount(userId);
                }
                response.code = responseCode.SUCCESS;
                response.message = responseMessage[responseCode.SCREENNAME_UPDATED_SUCCESSFULLY];
            }
            else {
                response.code = responseCode.SCREENNAME_CHANGE_NOT_ALLOWED;
                response.message = responseMessage[responseCode.SCREENNAME_CHANGE_NOT_ALLOWED];
                return response;
            }
        }
        else {
            // Inserting profile remarks
            // await rawQueriesDao.insertProfileRemarks(user, adminId, reason)

            // Adding screen Name change request
            await rawQueriesDao.insertScreenNameChangeRequest(user, newScreenName, adminName, reason)
            response.message = "ScreenName change request sent for approval";
        }

    } catch (error) {
        logger.error({
            err: error,
            methodName: "screenNameChange",
            fileName: path.basename(__filename),
        });
        response.code = 400;
        response.message = error.message;
    }
    return response;
};

const generateTemporaryScreenName = async (phone) => {
    try {
        let count = 0;
        let varPart = ['X', 'X', 'X', 'X', 'X'];

        let screenName;
        let existingScreenNames;

        // strings with atleast one X will be 5

        // so our logic will check Screen names with X,Y,Z in for loop with i=0
        // A,B,C in for loop with i=1 and so on

        // we will check Screen name in chunk of 15-15 Screen names 4 times in db
        for (let i = 0; i < 4; i++) {
            // array consisting of our created Screen names
            let screenNamearr = [];
            for (let i = 0; i < 15; i++) {
                // change the newVarPart 
                let newVarPart = createCharString(count, varPart);
                // generate newUSer name through it
                let screenName = createRandomScreenName(phone, newVarPart);
                screenNamearr.push(screenName);

                varPart = newVarPart;
                count++;
            }

            existingScreenNames = [];
            // these usernames are already present in db 
            existingScreenNames = await rawQueriesDao.temporaryUsernameExistCheck(screenNamearr);

            // now filtering array with values which are not in existing usernames
            const uniqueScreenNames = screenNamearr.filter(value => !existingScreenNames.includes(value));

            if (uniqueScreenNames.length) {
                // returning the first element of array
                screenName = uniqueScreenNames[0];
                return screenName;
            }

        }

        // if in case, all the screenNames created by us are present in db
        // it will send message to slack and return empty string to be saved in db
        let message = {
            source: 'ms_user',
            msg: ' unable to generate sequential temporary screen name for new user',
            data: {
                phone
            }
        }
        let eventData = {
            type: config.slackAlertType,
            message: JSON.stringify(message)
        }

        MessagePublisher.publish('sendToSlack', eventData);

        screenName = existingScreenNames[0] + makeid(2);
        return screenName;

    } catch (error) {
        logger.error({
            err: error,
            methodName: "generateTemporaryScreenName",
            fileName: path.basename(__filename),
        });
    }
};


function createRandomScreenName(phone, charString) {
    let screenName = '';
    let myArr = phone.split("");
    let charStringIndex = 0;
    for (let i = 1; i < myArr.length; i += 2) {
        myArr[i] = charString[charStringIndex];
        charStringIndex++;
    }
    screenName = myArr.join("");
    return screenName;
}

function createCharString(count, charString) {
    let newCharString = charString;
    if (count) {
        if (count % 5) {
            newCharString[5 - (count % 5)] = getNextChar(charString[5 - (count % 5)]);
        }
        else {
            newCharString[0] = getNextChar(charString[0]);
        }
    }
    return newCharString;
}

function getNextChar(char) {
    if (char === 'Z')
        return 'A';
    let nextAscii = char.charCodeAt(0) + 1;
    let nextChar = String.fromCharCode(nextAscii)
    return nextChar;
}

const suggestScreenNames = async (screenName) => {
    try {
        let result = [];
        let screenNameInput = screenName;

        let arr = Array(20) // array of size 20
            .fill()
            .map(() => Math.floor(1000 * Math.random()));

        // we can generate new screenNames , fill them in an array
        let newScreenNameArr = [];
        for (const element of arr) {
            let newScreenName = '';
            if (screenNameInput.length > 16) {
                newScreenName = screenNameInput.substring(0, 16) + element;
            }
            else {
                newScreenName = screenNameInput + element;
            }
            newScreenNameArr.push(newScreenName);
        }

        // these Screen names are already present in db 
        let existingScreenNames = await rawQueriesDao.temporaryUsernameExistCheck(newScreenNameArr);

        // now filtering array with values which are not in existing ScreenNames
        let uniqueScreenNames = newScreenNameArr.filter(value => !existingScreenNames.includes(value));
        result = [...uniqueScreenNames];

        // return the first 5 elements of array
        return result.slice(0, 5);

    } catch (error) {
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR);
    }
    res.json(responseObject);
};

function makeid(length) {
    var result = '';
    var characters = '0123456789';
    var charactersLength = characters.length;
    for (var i = 0; i < length; i++) {
        result += characters.charAt(Math.floor(Math.random() * charactersLength));
    }
    return result;
}

module.exports = {
    screenNameChange,
    generateTemporaryScreenName
};
