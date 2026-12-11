'use strict';
const maxmind = require('maxmind');
const path = require('path');
const _ = require('lodash');
const logger = require('../utils/logger.js').logger;
const uuidv4 = require('uuid/v4');
const config = require("../../bin/config").geoMMDBpath;
const redis = require("../redis/redis-manager");
const constant = require("../utils/constants");
const utils = require("../utils/utils");

async function checkIPGeoBloacking(request, response) {
    // const ip = request.headers['x-forwarded-for'] ||
    //     request.connection.remoteAddress ||
    //     request.socket.remoteAddress ||
    //     (request.connection.socket ? request.connection.socket.remoteAddress : null);
    const ip = utils.getIp(request)
    logger.info(ip, 'checkIPGeoBloacking request');

    if (!constant.onGeoBlockingFeature) {
        response.status(200).send({isBlocked: isBlocked});
    }

    if (request.cookies.sessionId) {
        try {
            let savedData =  await redis.get(request.cookies.sessionId);
            if (savedData) {
                const obj = JSON.parse(savedData);
                if (obj.isBlocked)
                    logger.info(ip, "Blocked CheckIPGeoBloacking");
                    response.status(200).send({isBlocked: obj.isBlocked});
            }
            else {
                createNewSession(request, response);
            }
        } catch (err) {
            logger.error("Redis read in CheckIPGeoBloacking", err);
            response.status(200).send({isBlocked: false});
        }
    }
    else {
        createNewSession(request, response);
    }

}

async function createNewSession(request, response) {
    const cityLookup = await maxmind.open( config.path + 'GeoLite2-City.mmdb');
    checkip(cityLookup, request, response);
}

function checkip(cityLookup, request, response) {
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
    if (isBlocked){
        logger.info(ip, "Blocked CheckIPGeoBloacking");
    }
    response.status(200).send({isBlocked: isBlocked});
}

module.exports = {
    checkIPGeoBloacking:checkIPGeoBloacking 
}
