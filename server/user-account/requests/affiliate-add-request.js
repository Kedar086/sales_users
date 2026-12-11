'use strict';
const Util = require('../../utils/utils');
const responseCode = require('../../utils/response-code');
const Joi = require('@hapi/joi');
class affiliateRequest {
      async addAffliateRequest(request, response, next){
        try {
            const Schema = Joi.object().keys({           
                affiliateName: Joi.string().required(),
                adminId: Joi.number().optional(),
                adminName: Joi.string().optional(),
                status:  Joi.number().required(),            
            });
            request.body = await Joi.validate(request.body, Schema);
            next(); 
        } catch (error) {        
            response.json(Util.errorMessage(error.details[0]));
        }
    }

     async updateAffliateRequest(request, response, next){
        try {
            const Schema = Joi.object().keys({           
                affiliateId: Joi.number().required(),
                adminId: Joi.number().optional(),
                adminName: Joi.string().optional(),
                status:  Joi.number().required(),            
            });
            request.body = await Joi.validate(request.body, Schema);
            next(); 
        } catch (error) {        
            response.json(Util.errorMessage(error.details[0]));
        }
    }
     async getAffiliateById(request, response, next){
        try {
            const Schema = Joi.object().keys({           
                affiliateId: Joi.number().required(),
                adminId: Joi.number().optional(),
                adminName: Joi.string().optional(),          
            });
            request.query = await Joi.validate(request.query, Schema);
            next(); 
        } catch (error) {        
            response.json(Util.errorMessage(error.details[0]));
        }
    }

    async approveAffliateTagRequest(request, response, next){
        try {
            const Schema = Joi.object().keys({           
                userIds: Joi.array().items(Joi.number().integer().required()),
                adminId: Joi.number().optional(),
                adminName: Joi.string().optional(),          
            });
            request.body = await Joi.validate(request.body, Schema);
            next(); 
        } catch (error) {        
            response.json(Util.errorMessage(error.details[0]));
        }
    }

}

module.exports = new affiliateRequest()