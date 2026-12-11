'use strict';
const services = require('../services');
const config = require('../../../bin/config');
const logger = require('../../utils/logger').logger;
const path = require('path');
const responseCode = require('../../utils/response-code');
const redis = require('../../redis/redis-manager');
const { rawQueriesDao } = require('../dao-manager');

const getUserPlatforms = async (req, res) => {
	try {
		const redis_key = req.originalUrl;
		const adminId = req.query.adminId
		delete req?.query?.adminId
		delete req?.query?.adminName
		let redisResponse = await redis.get(redis_key);
		if(adminId){
			let userData  = await rawQueriesDao.getUserInfo(adminId);
			if(Object.keys(userData).length > 0 && userData?.network_id != 0 ){
				req.query.network_id = userData.network_id
			}
		}
		// Redis Hit
		if (redisResponse) {
			console.log('redis_hit');
			return res.json(JSON.parse(redisResponse));
		}

		// Redis Miss
		const platformData =
			await services.platFormServices.getGamePlatformsWithNetworkIds(
				req.query
			);

		console.log('redis_mis');
		redis.set(redis_key, platformData, config.redisTimeOut);
		return res.json(platformData);
	} catch (error) {
		logger.error({
			err: error,
			methodName: 'getUserPlatforms',
			fileName: path.basename(__filename),
		});
		return res.json({
			code: responseCode.SOME_INTERNAL_ERROR,
			error: error.message,
		});
	}
};

module.exports = { getUserPlatforms };
