'use strict';
const config = require('../../bin/config');
const redis = require('../utils/redis-connection');
const redisManager = require('../redis/redis-manager');
const jwt = require('jsonwebtoken');
const tokenValidity = config.session.tokenValidaty;
const tokenAuthPrefix = config.session.tokenAuthPrefix;

module.exports = class TokenManager {
	static async setUserValue({ field, value = '', userId }) {
		try {
			let key = tokenAuthPrefix + userId;
			if (key == undefined || field == undefined || value == undefined) {
				return;
			}
			return redis.hmset(key, field, value);
		} catch (error) {
			throw error;
		}
	}

	static async setToken({
		userId,
		clientName,
		userName,
		ip,
		deviceId,
		ut,
		networkId,
		gender,
		isMobileVerified,
		sessionId,
		depAmt,
		userAddress,
		isAdmin,
	}) {
		try {
			let tokenValue = {
				userId,
				clientName: 'game',
				platform: clientName,
			};
			let token = jwt.sign(tokenValue, config.session.SECRET);

			let redisKey = tokenAuthPrefix + userId;
			let redisValue = {
				token: token,
				isBlock: false,
			};

			if (userName) {
				redisValue.userName = userName;
			}
			if (deviceId) {
				redisValue.deviceId = deviceId;
			} else {
				redisValue.deviceId = '';
			}

			if (ip) {
				redisValue.ip = ip;
			}

			let genderValue = '';

			if (gender) {
				genderValue = gender == 'male' ? 'M' : 'F';
			}
			
			redisValue.city = userAddress?.city || 'NA';
			redisValue.state = userAddress?.state || 'NA';
			redisValue.country = userAddress?.country || 'NA';
			

			redisValue.ut = ut ? ut : '';
			redisValue.nid = networkId ? networkId : '0';
			redisValue.gender = genderValue;
			redisValue.mobver = isMobileVerified ? true : false;
			console.log('setToken -> sessionId:', sessionId);
			redisValue.sessionId = sessionId ? sessionId : '';
			redisValue.depAmt = depAmt || 0;
			redisValue.isAdmin = isAdmin || 'N';
			console.log({
				redisKey,
				redisValue,
				msg: 'token manager',
			});
			redisManager.setHash(redisKey, redisValue);
			redis.expire(redisKey, tokenValidity);
			tokenValue.token = token;
			return tokenValue;
		} catch (e) {
			throw e;
		}
	}

	static async checkToken(token) {
		try {
			let verifyToken = token;
			const decoded = jwt.decode(verifyToken, config.session.SECRET);
			const redisKey = tokenAuthPrefix + decoded.userId;
			redis.expire(redisKey, tokenValidity);
			const tokenData = await redis.hgetallAsync(redisKey);
			if (tokenData) {
				if (
					(decoded.clientName == 'web_mobile' ||
						decoded.clientName == 'web_desktop') &&
					tokenData.wtoken
				) {
					verifyToken = tokenData.wtoken;
				} else if (tokenData.token) {
					verifyToken = tokenData.token;
				}
			}
			const verifyData = jwt.verify(verifyToken, config.session.SECRET);
			if(!(tokenData.token === token)){
				tokenData.token = ""
			}
			return tokenData ? { ...verifyData, ...tokenData } : false;
		} catch (err) {
			throw new Error('Invalid User Token');
		}
	}

	static authenticateToken = async (token) => {
		try {
			return await this.checkToken(token);
		} catch (err) {
			throw new Error('Invalid User Token');
		}
	};

	static async authenticateSfsToken(token, userId) {
		try {
			let redisKey = config.session.sfsTokenAuthPrefix + userId;
			let tokenData = await redis.getAsync(redisKey);
			if (tokenData === token) {
				return true;
			}
			return false;
		} catch (err) {
			throw new Error('Invalid User Token');
		}
	}

	static async removeToken(token) {
		let decoded = jwt.verify(token, config.session.SECRET) || {};

		if ('userId' in decoded) {
			let redisKey = tokenAuthPrefix + decoded.userId;
			let redisValue = {};
			let tokenData = await redis.hgetallAsync(redisKey);
			if (tokenData) {
				if (
					(decoded.clientName == 'web_mobile' ||
						decoded.clientName == 'web_desktop') &&
					tokenData.wtoken
				) {
					redisValue.wtoken = '';
				} else if (tokenData.token) {
					redisValue.token = '';
				}
			}

			//        redis.delAsync('web_token_'+decoded.userId)           // todo : note remove after move from php to node website
			redisManager.setHash(redisKey, redisValue);
		}

		return;
	}
};
