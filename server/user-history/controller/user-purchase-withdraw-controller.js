'use strict';
const services = require('../services');
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
const Excel = require('exceljs');

const getUserTransactionHistory = async (req, res) => {
	let responseObject = {};

	try {
		const response = await services.getUserTransactionHistory(req);
		// console.log('response',response.data);
		responseObject = Util.response(response.code, response.data);

		if (req.query.isDownloadable == 'true') {
			const workbook = new Excel.Workbook();
			let fileName = 'withdrawal_history';
			let worksheet = workbook.addWorksheet(fileName);

			worksheet.columns = [
				{ header: 'Date', key: 'modifiedOn', width: 10 },
				{ header: 'Action', key: 'type', width: 10 },
				{ header: 'Reference ID', key: 'refTxnId', width: 10 },
				{
					header: 'Total amount requested',
					key: 'totalAmount',
					width: 10,
				},
				{ header: 'TDS deducted', key: 'tdsDeducted', width: 10 },
				{
					header: 'Net Amount Transferred',
					key: 'netAmount',
					width: 10,
				},
				{ header: 'Payment Method', key: 'paymentMode', width: 10 },
				{ header: 'Deposit Code', key: 'bonusCode', width: 10 },
				{ header: 'Status', key: 'status', width: 10 },
			];
			let currentObj = {};

			for (let i = 0, length = response.data.length; i < length; i++) {
				let currentRow = response.data[i];
				currentObj = {};
				if (
					currentRow.type == 'withdraw' &&
					['Cancelled', 'Failed'].includes(currentRow.currentStatus)
				)
					continue;
				currentObj.modifiedOn = currentRow.modifiedOn;
				currentObj.type = currentRow.type;
				currentObj.refTxnId = currentRow.id;
				currentObj.totalAmount =
					currentRow.amount + (currentRow.tdsDeducted || 0);
				currentObj.tdsDeducted = currentRow.tdsDeducted || 0;
				currentObj.netAmount = currentRow.amount;
				currentObj.paymentMode = currentRow.paymentMode;
				currentObj.bonusCode = currentRow.bonusCode;
				currentObj.status =
					currentRow.type == 'withdraw'
						? currentRow.currentStatus
						: currentRow.status;
				worksheet.addRow(currentObj);
			}

			res.setHeader('Content-Type', 'application/vnd.openxmlformats');
			res.setHeader(
				'Content-Disposition',
				'attachment; filename=' + 'transaction_history.xlsx'
			);
			workbook.xlsx.write(res).then(function () {
				return;
			});
			return;
		}
	} catch (error) {
		console.log('error', error);
		responseObject = Util.response(responseCode.SOME_INTERNAL_ERROR, []);
	}
	res.json(responseObject);
};

module.exports = getUserTransactionHistory;
