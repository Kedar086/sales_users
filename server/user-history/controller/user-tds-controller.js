'use strict';
const services = require('../services')
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const Excel = require("exceljs");

const getUserTdsReport = async (req, res) => {
    let requestObject = req.query;
    let responseObject = {};

    try {
        const userTds = await services.userTdsServices(requestObject);
        if (req.query.adminId)
        {
        let columns=
        [{"header":"S.No.","key":"sno","type":"sno","isVisible":true},
        {"header":"TDS","key":"amount","type":"amount","isVisible":true},
        {"header":"Date","key":"addedOn","type":"dateTime","isVisible":true}]
            userTds.data.columns=columns
        }
        responseObject = Util.response(userTds.code, userTds.data);
        if (req.query.isDownload)
        {
            

            const workbook = new Excel.Workbook();
            let fileName = 'tds_history';
            let worksheet = workbook.addWorksheet(fileName);

            worksheet.columns = [
                {header: "S.No.", key: "sno", width: 10},
                {header: "TDS", key: "amount", width: 10},
                {header: "Date", key: "addedOn", width: 10},
              
            ];
            let currentObj = {};
            let responseObj = [];
            
            for (let i = 0, length = userTds.data.tdsData.length; i < length; i++) {
                let currentRow = userTds.data.tdsData[i];
                currentObj = {};
                currentObj.sno = currentRow.sno;
                currentObj.amount = currentRow.amount;
                currentObj.addedOn = currentRow.addedOn;
                worksheet.addRow(currentObj);
            }

            res.setHeader('Content-Type', 'application/vnd.openxmlformats');
            res.setHeader("Content-Disposition", "attachment; filename=" + "tds_history.xlsx");
            workbook.xlsx.write(res).then(function () {
                return;
            });
            return 
        }

    } catch (error) {
   
        responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, []);
    }
    res.json(responseObject)
};


module.exports = getUserTdsReport;

/**********************/
if (require.main === module) {
    (function () {
        var req = {
                query: {
                    userId: 22456,
                    //  dateRange: -1
                }
            },
            res = {
                json: function (result) {
                    console.log(JSON.stringify(result, null, 2));
                }
            };
        getUserTdsReport(req, res);
    })()
}