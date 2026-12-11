'use strict';
const responseCode = require('../../utils/response-code');
const Util = require('../../utils/utils');
function validate(request, response, next) {
	let userId = request.query.userId || false;
	let startDate = request.query.startDate || false;
	let endDate = request.query.endDate || false;
	if (validateParam(userId, startDate, endDate)) {
		return next();
	} else {
		response.json(Util.response(responseCode.RELEASE_UNIT_DATE_VALIDATE));
	}
}

function validateParam(userId, startDate, endDate) {
	if (userId && startDate && endDate) {
		return (
			Number(userId, startDate, endDate) &&
			validateStartDateEndDate(startDate, endDate)
		);
	}
	return false;
}

function validateStartDateEndDate(startDate, endDate) {
	let threeMonthsAgo = new Date();
	threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

	let stDate = new Date(parseInt(startDate));
	let edDate = new Date(parseInt(endDate));

	return stDate <= edDate && stDate >= threeMonthsAgo;
}

module.exports = validate;
