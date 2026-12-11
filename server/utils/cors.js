const cors = require("cors");
const { allowedDomains, methods, allowedHeaders, preflightContinue } = require('../../bin/config');
const path = require('path');
const logger = require('./logger.js').logger;

//nn 
module.exports = function (app) {
    try {
        let corsOptions = {
            origin: function (origin, callback) {
               try{
                // allow requests with no origin (like mobile apps or curl requests)
                if (!origin) return callback(null, true);
                // allowedDomains => process.env.allowedDomains
                const allowedDomains1 = "*" || JSON.parse(allowedDomains)
                if (allowedDomains1.includes("*")) {
                    return callback(null, true);
                }
                const pattern = /(\*)/gm;
                allowedDomains1.map(domain => {
                    if (pattern.test(domain)) {
                        let regex = new RegExp("^" + domain.replace(".", "\\.").replace("*", ".+"))
                        if (regex.test(origin)) {
                            return allowedDomains1.push(origin)
                        }
                    }
                })
				
				
                if (allowedDomains1.includes(origin)) {
                    callback(null, true);
                } else {
                    logger.error({
                        origin,
                        allowedDomains1,
                        methodName: 'cors',
                        fileName: path.basename(__filename)
                    });
                    let msg = 'The CORS policy for this site does not ' +
                        'allow access from the specified Origin.';
                    callback(new Error(msg), false);
                }
			   } catch (error) {
                logger.error({
                    err: error,
                    stack: error.stack,
                    methodName: 'cors',
                    fileName: path.basename(__filename)
                });
                    callback(null, true);
                }
            },
            methods: JSON.parse(methods),
            allowedHeaders: JSON.parse(allowedHeaders),
            preflightContinue,
            credentials: true,
            optionsSuccessStatus: 200
        };

        app.use(cors(corsOptions))
    } catch (error) {
        logger.error({
            err: error,
            stack: error.stack,
            methodName: 'cors',
            fileName: path.basename(__filename)
        });
    }
}