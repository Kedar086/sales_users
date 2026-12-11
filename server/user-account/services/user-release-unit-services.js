'use strict';
const userSessionDao = require('../dao-manager/user-session-mongo-dao');
const responseCode = require('../../utils/response-code');
const constants = require('../../utils/constants');

const getUserReleaseUnitInfo = async ({ userId, startDate, endDate }) => {
	let responseObject = {
		code: responseCode.SUCCESS,
		data: {
			totalReleaseUnit: 0,
		},
		message: '',
	};
	try {
		userId = parseInt(userId);
		startDate = new Date(parseInt(startDate));
		endDate = new Date(parseInt(endDate));
		let match = {
			$match: {
				uid: userId,
				tt: {
					$gte: startDate,
					$lte: endDate,
				},
			},
		};
		let group = {
			$group: {
				_id: '$uid',
				sum: { $sum: '$apramt' },
			},
		};
		let pipeline = [match, group];

		let approximateRakeAmount = await userSessionDao.aggregate(pipeline);

		const sum = approximateRakeAmount?.[0]?.sum ?? 0;
		responseObject.data.totalReleaseUnit = +(
			sum * constants.USER_RELEASE_UNIT_PERCENTAGE
		).toFixed(constants.USER_RELEASE_UNIT_PERCENTAGE_PRECISION);
	} catch (error) {
		throw error;
	}
	return responseObject;
};

module.exports = getUserReleaseUnitInfo;
