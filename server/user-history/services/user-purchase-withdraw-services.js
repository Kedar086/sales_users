const Utils = require('../../utils/utils');
const constant = require('../../utils/constants');
const util = require('util');
const responseCode = require('../../utils/response-code');
const logger = require('../../utils/logger').logger;
const path = require('path');

const getUserTransactionHistory = async (requestObject) => {
	const query = {
		...requestObject.query,
		networkId: requestObject?.tokenData?.nid,
	};

	let responseObject = Utils.responseFormat();
	logger.info({
		methodName: 'getUserTransactionHistory',
		fileName: path.basename(__filename),
	});

	try {
		let purchaseHistoryTask = [];
		let withdrawHistoryTask = [];
		let gstHistoryTask = [];
		let transactionHistory = [];
		if (query.type == 'deposit' || query.type == 'all' || !query.type) {
			purchaseHistoryTask = Utils.get(
				constant.GET_PURCHASE_HISTORY_URL,
				query
			);
		}
		if (query.type == 'withdraw' || query.type == 'all' || !query.type) {
			withdrawHistoryTask = Utils.get(
				constant.GET_WITHDRAW_HISTORY_URL,
				query
			);
		}
		if (query.type == 'gst' || query.type == 'all' || !query.type) {
			gstHistoryTask = Utils.get(
				constant.GET_PURCHASE_HISTORY_URL,
				query
			);
		}

		const [purchaseHistory, withdrawHistory, gstHistory] =
			await Promise.all([
				purchaseHistoryTask,
				withdrawHistoryTask,
				gstHistoryTask,
			]);
		if (purchaseHistory?.data?.purchaseData?.length > 0) {
			// adding deposit type in data
			Utils.addTypeOfTransaction(
				purchaseHistory.data.purchaseData,
				'deposit'
			);
			transactionHistory.push(...purchaseHistory.data.purchaseData);
		}
		if (withdrawHistory?.data?.length > 0) {
			// adding withdraw type in data
			Utils.addTypeOfTransaction(withdrawHistory.data, 'withdraw');
			transactionHistory.push(...withdrawHistory.data);
		}
		if (gstHistory?.data?.gstData?.length > 0) {
			transactionHistory.push(...gstHistory.data.gstData);
		}

		responseObject.code = responseCode.SUCCESS;
		responseObject.data = transactionHistory;
		return responseObject;
	} catch (error) {
		throw error;
	}
};

module.exports = getUserTransactionHistory;
