'use strict';
const maxmind = require('maxmind');
const path = require('path');
const _ = require('lodash');
const logger = require('../utils/logger.js').logger;
const utils = require('../utils/utils');
const responseCode = require('../utils/response-code');
const uuidv4 = require('uuid/v4');
const config = require("../../bin/config").geoMMDBpath;
const redis = require("../redis/redis-manager");
const constant = require("../utils/constants");
const utils = require("../utils/utils");

function checkIPGeoBloacking(request, response, next) {
    let responseObj = utils.responseFormat()
    const ip = utils.getIp(request)
    // const ip = request.headers['x-forwarded-for'] ||
    //     request.connection.remoteAddress ||
    //     request.socket.remoteAddress ||
    //     (request.connection.socket ? request.connection.socket.remoteAddress : null);
    logger.info(ip, 'checkIPGeoBloacking request');

    if (!constant.onGeoBlockingFeature) {
        next();
        return;
    }

    if (request.cookies.sessionId) {
        try {
            let savedData = redis.get(request.cookies.sessionId);
            if (savedData) {
                const obj = JSON.parse(savedData);

                if (obj.isBlocked) {
                    logger.info(ip, "Blocked CheckIPGeoBloacking");
                 //   responseObj.code =

                }

            //    response.locals.loginData.isBlocked = obj.isBlocked;          // todo send block ip error  message
                next();
            }
            else {
                createNewSession(request, response, next);
            }
        } catch (err) {
            logger.error("Redis read in CheckIPGeoBloacking", err);
            response.locals.loginData.isBlocked = false;
            next();
        }
    }
    else {
        createNewSession(request, response, next);
    }

}

async function createNewSession(request, response, next) {
    const cityLookup = await maxmind.open<CityResponse>(config.path + 'GeoLite2-City.mmdb');
    checkip(cityLookup, request, response, next);
}

function checkip(cityLookup, request, response, next) {
    const uuid = uuidv4();
    const ip = utils.getIp(request)
    // const ip = request.headers['x-forwarded-for'] ||
    //     request.connection.remoteAddress ||
    //     request.socket.remoteAddress ||
    //     (request.connection.socket ? request.connection.socket.remoteAddress : null);
    const city = cityLookup.get(ip);

    let isBlocked = false;

    if (city) {
        const subdivisions = city.subdivisions;

        if (subdivisions) {
            for (let i = 0; i < subdivisions.length; i++) {
                const lst = _.partition(constant.states, function (o) {
                    return o === subdivisions[i].names.en.toUpperCase();
                });

                if (lst[0] && lst[0].length > 0) {
                    isBlocked = true;
                    break;
                }
            }
        }

    }

    const data = {isBlocked: isBlocked};

    response.cookie('sessionId', uuid, {maxAge: 1000000000, httpOnly: false});

    redis.set(uuid,data)
    if (isBlocked)
        logger.info(ip, "Blocked CheckIPGeoBloacking");           // todo send block ip error  message

    response.locals.loginData.isBlocked = isBlocked;
    next();

}

module.exports = checkIPGeoBloacking;
