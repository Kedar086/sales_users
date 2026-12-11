/*
'use strict';

const chai = require('chai');
const chaiHttp = require('chai-http');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
process.env.PORT = 4001;
const server = require('../bin/www');
const responseCode = require('../server/utils/response-code');
const util = require('../server/utils/utils');

chai.should();
chai.use(chaiHttp);
chai.use(sinonChai);

const expect = chai.expect;
let request;


//const repo = require('../../models');
const assert = require('assert');

//const data = require('../data');  // input data
//const { validPostData, validPutData, validPutDataWithAmount, userData,statusMapping ,reserveCoverage} = data.reserveData;
const {
    userProfileServices,
    MobileVerificationServices,
} = require('../server/user-master/services');

function restoreStub(...stub) {
    for (let k = 0; k < stub.length; k++) {
        stub[k].restore();
    }
}


describe('User', () => {
    let userId;
    before(async () => {
        request = chai.request(server).keepOpen()
    })

    afterEach(() => sinon.restore());

    after(() => request.close())

    it('should check if mobile exists', async () => {
        let stub = sinon.stub(userProfileServices, 'checkMobileNumberExists').returns(true);
        const response = await request.get('/api/v1/user/mobile/exists?mobile=1234567890');
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', responseCode.DUPLICATE_MOBILE_NUMBER);
    });

    it('should check if mobile does not exists', async () => {
        let stub = sinon.stub(userProfileServices, 'checkMobileNumberExists').returns(false);
        const response = await request.get('/api/v1/user/mobile/exists?mobile=1234567890');
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', responseCode.SUCCESS);
    });

    it('should check if mobile already asigned to other user', async () => {
        let options = {
            userId: 14,
            alternate: 'false',
            mobile: '1234567890',
        };
        let stub = sinon.stub(MobileVerificationServices, 'getProfileDetails').returns({
            userId: 14,
            alternateNumber: '',
            mobile: '',
        });
        stub = sinon.stub(MobileVerificationServices, 'isMobileNumberAvailable').returns(false);

        const response = await request.post('/api/v1/user/mobile/send-otp').send(options);
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', responseCode.DUPLICATE_MOBILE_NUMBER);
    });

    it('should check if alternate mobile already asigned to other user', async () => {
        let options = {
            userId: 14,
            alternate: 'true',
            mobile: '1234567890',
        };
        let stub = sinon.stub(MobileVerificationServices, 'getProfileDetails').returns({
            userId: 14,
            alternateNumber: '',
            mobile: '',
        });
        stub = sinon.stub(MobileVerificationServices, 'isMobileNumberAvailable').returns(false);

        const response = await request.post('/api/v1/user/mobile/send-otp').send(options);
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', responseCode.DUPLICATE_MOBILE_NUMBER);
    });

    it('should check if mobile already verified', async () => {
        let options = {
            userId: 14,
            alternate: 'false',
            mobile: '1234567890',
        };
        let stub = sinon.stub(MobileVerificationServices, 'getProfileDetails').returns({
            userId: 14,
            alternateNumber: '1234567890',
            mobile: '1234567890',
        });
        let doc = {
                alternateMobileVerification: 1,
                verified: 1,
            },
            created = false;
        stub = sinon.stub(MobileVerificationServices, 'findOrCreateMobileDetails').returns([doc,created]);

        const response = await request.post('/api/v1/user/mobile/send-otp').send(options);
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', responseCode.MOBILE_ALREADY_VERIFIED);
    });

    it('should check if alternate mobile already verified', async () => {
        let options = {
            userId: 14,
            alternate: 'true',
            mobile: '1234567890',
        };
        let stub = sinon.stub(MobileVerificationServices, 'getProfileDetails').returns({
            userId: 14,
            alternateNumber: '1234567890',
            mobile: '1234567890',
        });
        let doc = {
                alternateMobileVerification: 1,
                verified: 1,
            },
            created = false;
        stub = sinon.stub(MobileVerificationServices, 'findOrCreateMobileDetails').returns([doc, created]);

        const response = await request.post('/api/v1/user/mobile/send-otp').send(options);
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', responseCode.MOBILE_ALREADY_VERIFIED);
    });


    it('should check if mobile otp sent', async () => {
        let options = {
            userId: 14,
            alternate: 'false',
            mobile: '1234567890',
        };
        let stub = sinon.stub(MobileVerificationServices, 'getProfileDetails').returns({
            userId: 14,
            alternateNumber: '1234567890',
            mobile: '1234567890',
        });
        let doc = {
                alternateMobileVerification: 0,
                verified: 0,
                modifiedOn: util.mysqlDate()
            },
            created = false;
        stub = sinon.stub(MobileVerificationServices, 'findOrCreateMobileDetails').returns([doc, created]);

        const response = await request.post('/api/v1/user/mobile/send-otp').send(options);
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', responseCode.SUCCESS);
    });

    it('should check if mobile number doesn\'t exists' , async () => {
        let options = {
            userId: 14,
            alternate: 'false',
            code: 123456,
        };
        let stub = sinon.stub(MobileVerificationServices, 'getMobileDetailsByUserId').returns(null);
        const response = await request.post('/api/v1/user/mobile/confirm-otp').send(options);
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', responseCode.MOBILE_NOT_EXISTS);
    });

    it('should check if mobile number doesn\'t exists' , async () => {
        let options = {
            userId: 14,
            alternate: 'false',
            code: 123456,
        };
        let stub = sinon.stub(MobileVerificationServices, 'getMobileDetailsByUserId').returns({
            alternateMobileVerification:1,
            verified:1,
            modifiedOn: util.mysqlDate()
        });
        const response = await request.post('/api/v1/user/mobile/confirm-otp').send(options);
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', responseCode.MOBILE_NOT_EXISTS);
    });
});


//  "test": "./node_modules/mocha/bin/mocha test/!**!/!*",

/!* "test": "nyc --reporter=html --reporter=text mocha --recursive --exit"*!/*/
