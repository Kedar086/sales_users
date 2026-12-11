'use strict';
const responseMessage = require('./response-message');
const responseCode = require('./response-code');
const axios = require('axios');
const generatePassword = require('password-generator');
const serverAuth = require('../../bin/config').serverAuth;
const config = require('../../bin/config');
const ipRangeCheck = require('ip-range-check');
const net = require('net');
const rabbit = require('./claim-data-rabbit');
const logger = require('./logger').logger;
const Validator = require('./validator');
const constant = require('./constants');
const moment = require('moment');
const maxmind = require('maxmind');
const path = require('path');
const _ = require('lodash');
const uuidv4 = require('uuid/v4');
const redis = require('../redis/redis-manager');
let cityLookup = null;
const rp = require('request-promise-native');
const csv = require('csvtojson');
const constants = require('./constants');
const MessagePublisher = require("./message_publisher")

module.exports = class utils {
	constructor() {}

	static response(code, data, message) {
		let returnObj = {
			code: code,
		};
		if (message) {
			returnObj.message = message;
		} else {
			returnObj.message = responseMessage[code];
		}
		if (data) {
			returnObj.data = data;
		}
		return returnObj;
	}

	static responseFormat(code = 200, data = {}, message = '') {
		return {
			code: code,
			data: data,
			message: message,
		};
	}

	// static async prepareSmsParameters(type,params){
	// 	try{

	// 	}
	// 	catch(err){
	// 		logger.error({
	// 			"method":"prepareSmsParameters",
	// 			err:err.message,
	// 			"error":err
	// 		})
	// 	}
	// }
	static async sendEventSms(params){
		params.devName = constant.MESSAGE_VARIANTS.devName
		let resp =  await this.post(constant.SEND_SMS, params);
		logger.info({
		"message":"sendEventSms",
			"params":params,
			"resp":resp.data
		})
		await MessagePublisher.publish(constant.communicationEvents.SEND_SMS,params)
	}
	static async sendOtpSms(params) {
		params.type = 'OTP';
		if (params.templateData && !params.templateData.appCode) {
			params.templateData.appCode = config.appCode;
		}
		console.log('constant:::::', constant.communicationEvents.SEND_SMS);
		await MessagePublisher.publish(constant.communicationEvents.SEND_SMS,params)
	}

	static calcDateRange(dateRange) {
		let startDate = null;
		let endDate = null;
		let currentMonth = new Date().getMonth();
		if (dateRange === 'all') {
			startDate = new Date('2011-01-01');
		} else if (dateRange === 'cf') {
			startDate = moment().set('month', 3).startOf('month')._d;
			if (currentMonth >= 0 && currentMonth < 3) {
				startDate = moment()
					.set('month', 3)
					.startOf('month')
					.subtract(1, 'year')._d;
			}
		} else if (dateRange === 'lf') {
			startDate = moment()
				.set('month', 3)
				.subtract(1, 'year')
				.startOf('month')._d;
			endDate = moment().set('month', 2).endOf('month')._d;
			if (currentMonth >= 0 && currentMonth < 3) {
				startDate = moment()
					.subtract(2, 'year')
					.set('month', 3)
					.startOf('month')._d;
				endDate = moment()
					.subtract(1, 'year')
					.set('month', 2)
					.endOf('month')._d;
			}
		} else {
			dateRange = parseInt(dateRange);
			startDate = new Date();
			startDate.setDate(new Date().getDate() - dateRange);
			startDate.setHours(0, 0, 0);
		}
		let returnObj = {
			startDate: startDate,
		};
		if (endDate !== null) returnObj.endDate = endDate;
		return returnObj;
	}

	static filter(raw, allowed) {
		return Object.keys(raw)
			.filter((key) => allowed.includes(key))
			.reduce((obj, key) => {
				obj[key] = raw[key];
				return obj;
			}, {});
	}
	static convertToCamelcase(raw) {
		return _.mapKeys(raw, (v, k) => _.camelCase(k));
	}

	static random(min, max) {
		var argc = arguments.length;
		if (argc === 0) {
			min = 100000;
			max = 999999;
		} else if (argc === 1) {
			throw new Error(
				'Warning: rand() expects exactly 2 parameters, 1 given'
			);
		} else {
			min = parseInt(min, 10);
			max = parseInt(max, 10);
		}
		return Math.floor(Math.random() * (max - min + 1)) + min;
	}

	static timeDiff(startTime, endTime, second = false) {
		console.log("startTime", startTime)
		console.log("endTime",endTime)
		startTime = moment(startTime);
		endTime = endTime ? moment(endTime) : moment();

		console.log('Start Time:', startTime.format());
		console.log('End Time:', endTime.format());

		const difType = second ? 'seconds' : 'minutes';
		console.log("time diff", Math.abs(startTime.diff(endTime, difType)))
		return Math.abs(startTime.diff(endTime, difType));
	}
	static treatAsLocal(time) {
		const isoDate = new Date(time).toISOString();
		const convertedDate = isoDate.slice(0, -1);
		return new Date(convertedDate);
	}

	static mysqlDate() {
		return moment().format('YYYY-MM-DD HH:mm:ss');
	}

	static async postData(uri, body, isInternal = true) {
		return await this.post(
			uri,
			body,
			isInternal,
			'application/x-www-form-urlencoded'
		);
	}

	static async postAttributes(url, params) {
		let response = this.responseFormat();
		try {
			const payload = {
				url,
				data: params,
				timeout: constant.TIMEOUT,
				method: 'post',
				headers: {
					Authorization: config.webengage.authorization_key,
					'Cache-Control': 'no-cache',
					'Content-Type': constant.WEBENAGE_ATTRIBUTE_CONTENT_TYPE,
				},
			};

			let result = await axios(payload);
			response.data = result.data;
			return response;
		} catch (error) {
			if (error.response) {
				logger.error(
					{ err: error.response },
					'error occured while making http post request'
				);
				// The request was made and the server responded with a status code
				// that falls out of the range of 2xx
				response.code = error.response.status;
				response.message = error.message;
				response.data = error.response.data;
			} else if (error.request) {
				logger.error(
					{ err: error.request },
					'error occured while making http post request'
				);
				// The request was made but no response was received
				// `error.request` is an instance of XMLHttpRequest in the browser and an instance of
				// http.ClientRequest in node.js
				response.code = error.request.status;
				response.message = error.message;
				response.data = {};
			} else {
				logger.error(
					{ err: error.message },
					'error occured while making http post request'
				);
				response.code = error.status;
				response.message = error.message;
				response.data = {};
			}
			return response;
		}
	}

	static async post(
		url,
		data = {},
		isInternal = true,
		contentType = 'application/json',
		username
	) {
		try {
			const payload = {
				url,
				data,
				method: 'post',
				headers: {
					'content-type': contentType,
					// 'Accept': 'application/json'
				},
			};
			if (isInternal) {
				payload.headers.accessKey = serverAuth.accessKey;
			}
			if (username != '' && username != undefined) {
				payload.headers.username = username;
			}
			let result = await axios(payload);
			return result.data;
		} catch (error) {
			console.log('Error.message:', error.message);
			if (error.response) {
				logger.error(
					{ err: error.response },
					'error occured while making http post request'
				);
				// The request was made and the server responded with a status code
				// that falls out of the range of 2xx
				throw new Error(error.response.data);
			} else if (error.request) {
				logger.error(
					{ err: error.request },
					'error occured while making http post request'
				);
				// The request was made but no response was received
				// `error.request` is an instance of XMLHttpRequest in the browser and an instance of
				// http.ClientRequest in node.js
				throw new Error(error.request);
			} else {
				logger.error(
					{ err: error.message },
					'error occured while making http post request'
				);
				throw new Error(error.message);
			}
		}
	}

	// static async get(url, params, isInternal = true) {
	//   try {
	//     const payload = {
	//       params,
	//       timeout: constant.TIMEOUT,
	//       method: "get",
	//       headers: {
	//         "content-type": "application/json",
	//         Accept: "application/json",
	//       },
	//     };
	//     if (isInternal) {
	//       payload.headers.accessKey = serverAuth.accessKey;
	//     }
	//     let result = await axios.get(url, payload);
	//     return result.data;
	//   } catch (error) {
	//     if (error.response) {
	//       logger.error(
	//         { err: error.response },
	//         "error occured while making http get request"
	//       );
	//       // The request was made and the server responded with a status code
	//       // that falls out of the range of 2xx
	//       throw new Error(error.response.data);
	//     } else if (error.request) {
	//       logger.error(
	//         { err: error.request },
	//         "error occured while making http get request"
	//       );
	//       // The request was made but no response was received
	//       // `error.request` is an instance of XMLHttpRequest in the browser and an instance of
	//       // http.ClientRequest in node.js
	//       throw new Error(error.request);
	//     } else {
	//       logger.error(
	//         { err: error.message },
	//         "error occured while making http get request"
	//       );
	//       throw new Error(error.message);
	//     }
	//   }
	// }

	static maskMobile(mobile) {
		return (
			mobile.substr(0, 2) +
			'*'.repeat(mobile.length - 4) +
			mobile.substr(-2)
		);
	}

	static maskemail(email) {
		let temp = email.split('@');
		if (temp[0].length == 1) {
			return email;
		}
		return (
			temp[0].substr(0, 1) +
			'*'.repeat(temp[0].length - 2) +
			temp[0].substr(-1) +
			'@' +
			temp[1]
		);
	}

	static generateOtp() {
		return generatePassword(6, false, /[\d]/);
	}

	static generatePassword() {
		return generatePassword(8, false, /[a-zA-Z]/);
	}

	static isBot(clientIp) {
		try {
			if (
				clientIp &&
				clientIp != '' &&
				(config.claimChips.botsAllowedIpv4.length > 0 ||
					config.claimChips.botsAllowedIpv6.length > 0)
			) {
				if (net.isIPv4(clientIp)) {
					for (
						var i = 0;
						i < config.claimChips.botsAllowedIpv4.length;
						i++
					) {
						if (
							config.claimChips.botsAllowedIpv4[i].indexOf('/') >
							0
						) {
							if (
								ipRangeCheck(
									clientIp,
									config.claimChips.botsAllowedIpv4[i]
								)
							)
								return true;
						} else if (
							config.claimChips.botsAllowedIpv4[
								i
							].toLowerCase() === clientIp.toLowerCase()
						) {
							return true;
						}
					}
				} else {
					//ipv6
					for (
						var i = 0;
						i < config.claimChips.botsAllowedIpv6.length;
						i++
					) {
						if (
							config.claimChips.botsAllowedIpv6[i].indexOf('/') >
							0
						) {
							if (
								ipRangeCheck(
									clientIp,
									config.claimChips.botsAllowedIpv6[i]
								)
							)
								return true;
						} else if (
							config.claimChips.botsAllowedIpv6[
								i
							].toLowerCase() === clientIp.toLowerCase()
						) {
							return true;
						}
					}
				}
			}
		} catch (error) {
			logger.error({
				error: error.stack,
				methodName: 'isBot',
				fileName: path.basename(__filename),
			});
		}
		return false;
	}

	static randomIntFromInterval(min, max) {
		return Math.floor(Math.random() * (max - min + 1) + min);
	}

	static sendGamoogaEvent(data) {
		try {
			rabbit.push(JSON.stringify(data));
		} catch (error) {
			logger.error({
				error: error.stack,
				methodName: 'sendGamoogaClaimChipsEvent',
				fileName: path.basename(__filename),
			});
		}
	}

	static async postCommonGateway(
		url,
		data,
		isInternal = true,
		headers = {
			'content-type': 'application/json',
			Accept: 'application/json',
		}
	) {
		try {
			const payload = {
				...data,
				timeout: constant.TIMEOUT,
				method: 'post',
				headers,
			};
			if (isInternal) {
				payload.headers.accessKey = serverAuth.accessKey;
			}
			let result = await axios.post(url, payload);
			return result.data;
		} catch (error) {
			logger.error(
				{ err: error.message },
				'error occured while making http get request'
			);
			throw new Error(error.message);
		}
	}

	static async get(
		url,
		params = {},
		isInternal = true,
		headers = {
			'content-type': 'application/json',
			Accept: 'application/json',
		}
	) {
		try {
			const timeout = this.getTimeout(url);

			const payload = {
				params: params,
				timeout,
				method: 'get',
				headers,
			};
			if (isInternal) {
				payload.headers.accessKey = serverAuth.accessKey;
			}
			let result = await axios.get(url, payload);

			return result.data;
		} catch (error) {
			logger.error(
				{ err: error.message },
				'error occured while making http get request'
			);
			throw new Error(error.message);
		}
	}

	static getTimeout(url) {
		if (url == constant.SHORTEN_URL) {
			return 10000;
		}
		return constant.TIMEOUT;
	}

	static getSmsDevName(source) {
		let devName = constant.IGAME;
		if (source === 'igamelive') devName = constant.IGAME_LIVE;
		else if (source === 'igamein') devName = constant.IGAME_IN;
		else if (source === 'igamegames') devName = constant.IGAME_GAMES;
		return devName;
	}

	static errorMessage(details) {
		let res = this.responseFormat(responseCode.INVALID_REQUEST_PARAMS);
		res.message = responseMessage[res.code];
		if (details.type == 'string.regex.base') {
			let key =
				details.context.key.charAt(0).toUpperCase() +
				details.context.key.slice(1);
			if (key && key === 'Mobile') {
				key = 'Mobile Number';
			}
			res.message = `${key} is Invalid.`;
			res.data = {
				isJoi: true,
				key: details.context.key,
			};
		}
		if (details.type == 'any.required') {
			res.message = `${details.context.key} is required.`;
			res.data = {
				isJoi: true,
				key: details.context.key,
			};
		}
		if (details.type == 'number.base') {
			let key =
				details.context.key.charAt(0).toUpperCase() +
				details.context.key.slice(1);
			res.message = `${key} is Invalid.`;
			res.data = {
				isJoi: true,
				key: details.context.key,
			};
		}
		if (details.type == 'string.base') {
			let key =
				details.context.key.charAt(0).toUpperCase() +
				details.context.key.slice(1);
			res.message = `${key} is Invalid.`;
			res.data = {
				isJoi: true,
				key: details.context.key,
			};
		}
		if (details.type == 'any.allowOnly') {
			let key =
				details.context.key.charAt(0).toUpperCase() +
				details.context.key.slice(1);
			res.message = `${key} is Invalid.`;
			res.data = {
				isJoi: true,
				key: details.context.key,
			};
		}

		if (details.type == 'string.regex.invert.base') {
			res.message = `${details.context.key} must match pattern.`;
			res.data = {
				isJoi: true,
				key: details.context.key,
			};
		}

		if (details.type == 'string.min') {
			res.message = `${details.context.key} length must be at least ${details.context.limit} characters long.`;
			res.data = {
				isJoi: true,
				key: details.context.key,
			};
		}
		if (details.type == 'string.max') {
			res.message = `${details.context.key} length must be less than or equal to ${details.context.limit} characters long.`;
			res.data = {
				isJoi: true,
				key: details.context.key,
			};
		}

		if (details.type == 'string.alphanum') {
			res.message = `${details.context.key} must only contain alpha-numeric characters.`;
			res.data = {
				isJoi: true,
				key: details.context.key,
			};
		}

		if (details.type == 'object.allowUnknown') {
			let key = details.context.key.toUpperCase();
			res.message = `${key} is not Allowed.`;
			res.data = {
				isJoi: true,
				key: details.context.key,
			};
		}

		if (details.type == 'string.length') {
			res.message = `${details.context.key} length must be ${details.context.limit} characters long.`;
			res.data = {
				isJoi: true,
				key: details.context.key,
			};
		}
		if (details.type == 'number.greater') {
			res.message = `${details.context.key} must be greater`;
			res.data = {
				isJoi: true,
				key: details.context.key,
			};
		}
		if (details.type == 'string.email') {
			res.message = `Enter a valid email.`;
			res.data = {
				isJoi: true,
				key: details.context.key,
			};
		}
		return res;
	}

	static async getAddress({ ip }) {
		try {
			if (cityLookup == null) {
				cityLookup = await maxmind.open(
					config.geoMMDBpath.path + 'GeoLite2-City.mmdb'
				);
			}
			const address = cityLookup.get(ip);
			let addressObj = {};
			if (address) {
				const subdivisions = address.subdivisions;
				if (subdivisions && subdivisions.length) {
					addressObj.states = subdivisions[0].names.en;
				}
				if (address.country) {
					addressObj.country = address.country.names.en;
				}
				if (address.city) {
					addressObj.city = address.city.names.en;
				}
			}
			return addressObj;
		} catch (error) {
			logger.error({
				error,
				methodName: 'getAddress',
				fileName: path.basename(__filename),
			});
			return {};
		}
	}

	// this method decode base64 encoded string
	static getDecodedString(encodedString) {
		let decodedString = '';
		let buff = new Buffer(encodedString, 'base64');
		decodedString = buff.toString('utf8');
		return decodedString;
	}

	// this method return current linux time
	static getCurrentLinuxTime() {
		return Math.floor(Date.now() / 1000);
	}

	static getIp(req = {}) {
		const ips_user = {
			endPoint: req.originalUrl,
			real: req.headers['x-real-ip'],
			connection: req.headers['cf-connecting-ip'],
			forwarded: req.headers['x-forwarded-for']?.split(',')[0]?.trim(),
			remoteAddress: req.connection.remoteAddress,
		};
		console.log({ ips_user });
		return ips_user.forwarded || ips_user.real || ips_user.connection;
	}

	static async RAFAPIRequest(url, data, headers = null) {
		try {
			const payload = {
				url,
				params: data,
				timeout: constant.TIMEOUT,
				method: 'get',
				headers: {
					'content-type': 'application/json',
					// 'Accept': 'application/json'
				},
			};

			if (headers != null) {
				payload.headers = headers;
			}

			let result = await axios(payload);
			return result.data;
		} catch (error) {
			logger.error({ err: error, msg: 'RAF service error' });
			return {};
		}
	}

	static async fetchAddress({ ip, lat, long }) {
		try {
			let addressObj = {};
			if (ip) {
				addressObj = await this.get(
					constant.GET_ADDRESS_WITH_BLOCK,
					{
						ip: ip,
					},
					true
				);
			}
			logger.info({
				ip,
				resp: addressObj,
				msg: 'location from ip---',
			});

			if (
				addressObj.code == responseCode.SUCCESS &&
				addressObj.data &&
				addressObj.data.isBlock == false &&
				'userState' in addressObj.data
			) {
				return addressObj.data;
			}

			if (lat && long) {
				addressObj = await this.get(
					constant.GET_ADDRESS_WITH_LAT_LONG,
					{
						lat: lat,
						lon: long,
					},
					true
				);
			}

			logger.info({
				lat,
				long,
				resP: addressObj,
				msg: 'location from lat and long---',
			});
			return addressObj.data || {};
		} catch (error) {
			logger.error({
				err: error,
				stack: error.stack,
				methodName: 'fetchAddress',
				fileName: path.basename(__filename),
			});
			return {};
		}
	}

	static sortArray(arr) {
		const sorter = (a, b) => {
			return (
				new Date(a.addedOn).getTime() - new Date(b.addedOn).getTime()
			);
		};
		arr.sort(sorter);
		arr = arr.reverse();
	}

	static addTypeOfTransaction(arr, type) {
		arr.map((transaction) => {
			transaction.type = type;
			if (type == 'deposit' && transaction.status == 'approved') {
				transaction.status = 'success';
			}
			if (type == 'deposit' && transaction.status == 'error') {
				transaction.status = 'failed';
			}
			if (
				type == 'withdraw' &&
				transaction.currentStatus == 'Request Received'
			) {
				transaction.currentStatus = 'Pending';
			}
			if (
				transaction.status == 'success' ||
				transaction.currentStatus == 'Approved'
			) {
				transaction.classStatus = 'clr-04';
			}
			if (
				transaction.status == 'pending' ||
				transaction.currentStatus == 'Pending'
			) {
				transaction.classStatus = 'clr-82';
			}
			if (
				transaction.status == 'failed' ||
				transaction.status == 'cancelled'
			) {
				transaction.classStatus = 'clr-19';
			}
			if (
				transaction.currentStatus == 'Failed' ||
				transaction.currentStatus == 'Cancelled'
			) {
				transaction.classStatus = 'clr-19';
			}
		});
	}

	static getUserDataType(user) {
		var requestData = {};

		if (Validator.isValidEmail(user)) {
			requestData.email = user;
			requestData.userDataType = 'EMAIL_ID';
		} else if (Validator.isValidMobile(user)) {
			requestData.mobile = user;
			requestData.userDataType = 'MOBILE_NO';
		} else {
			requestData.userName = user;
			requestData.userDataType = 'USER_NAME';
		}
		return requestData;
	}

	static getDayDifference(startDate, endDate) {
		return Math.round(
			(endDate.getTime() - startDate.getTime()) / (1000 * 3600 * 24)
		);
	}

	static generateToken() {
		return generatePassword(36, false);
	}

	static async getCsvData(files) {
		try {
			let csvDataRecord = [];
			//console.log(files,"files.....");
			if (
				typeof files != 'undefined' &&
				typeof files.csvData != 'undefined' &&
				files.csvData.path != ''
			) {
				csvDataRecord = await csv().fromFile(files.csvData.path);
			}

			return csvDataRecord;
		} catch (error) {
			throw error;
		}
	}
};

if (require.main == module) {
	console.log(utils.calcDateRange('lf'));
}
