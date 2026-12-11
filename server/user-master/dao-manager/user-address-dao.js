'use strict';
const userAddress = require('../models/cp_user_address');
const Dao = require('./dao');

class UserAddressData extends Dao {

    constructor() {
        super(userAddress);
    }



    async isUserAddress(params) {
        //super.findOne()
        let userAddressData=await this.findOne({userId:params.userId})
        return  (userAddressData.address !== '' && userAddressData.pincode !== '' && userAddressData.pincode !== 0)

    }
}

module.exports = new UserAddressData();