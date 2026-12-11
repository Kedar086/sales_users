"use strict";

const utils = require("../../utils/utils");
const rawQueriesDao = require("../dao-manager/raw-queries-dao");
const constant = require("../../utils/constants");
const Util = require("../../utils/utils");
const config = require("../../../bin/config");
const exec = require("child_process").exec;
const responseCode = require("../../utils/response-code");

class PromoCodeServices {
  execute(command, callback) {
    exec(command, function (error, stdout, stderr) {
      callback(stdout);
    });
  }
  async downloadGameLogs(params) {
    let responseObject = utils.responseFormat();
    let { tableId } = params;
    try {
      if (!tableId) throw new Error("Please send all the required fields");
      let pokerLogList = "";
      let filename = `ls ${config.POKER_GAME_LOG_FILE_PATH}poker_${tableId}.log*`;
      this.execute(filename, (res) => {
        res = res.trim();
        res = res.split("\n");
        if (res.length > 0) {
          for (let date of res) {
            if (date) {
              pokerLogList += `<li><a href=/admin/user/downloadGameLogByTable?tableName=${date}>$a</a></li>`;
            }
          }
        }
      });
      responseObject.data = pokerLogList;
      responseObject.code = responseCode.SUCCESS;
    } catch (err) {
      throw err;
    }
    return responseObject;
  }
  async downloadLogFile(params) {
    let responseObject = utils.responseFormat();
    let { tableName } = params;
    try {
      if (!tableName) throw new Error("Please send all the required fields");
      let filepath = `${config.POKER_GAME_LOG_FILE_PATH}${tableName}`;
      const file = fs.readFileSync(filepath, {
        encoding: "utf8",
        flag: "r",
      });
      responseObject.data = file;
      responseObject.code = responseCode.SUCCESS;
    } catch (err) {
      throw err;
    }
    return responseObject;
  }
}

module.exports = new PromoCodeServices();
