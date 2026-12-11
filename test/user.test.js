/*
'use strict';

const chai = require('chai');
const chaiHttp = require('chai-http');
const sinon = require('sinon');
const sinonChai = require('sinon-chai');
const server = require('../bin/www');

chai.should();
chai.use(chaiHttp);
chai.use(sinonChai);

const expect = chai.expect;
let request;


//const repo = require('../../models');
const assert = require('assert');

//const data = require('../data');  // input data
//const { validPostData, validPutData, validPutDataWithAmount, userData,statusMapping ,reserveCoverage} = data.reserveData;
const {userProfileServices,userServices} = require('../server/user-master/services');

function restoreStub(...stub) {
    for (let k = 0; k < stub.length; k++) {
        stub[k].restore();
    }
}


describe('User', () =>{
    let userId;
    before(async () => {
        request= chai.request(server).keepOpen()
    })

    afterEach(() => sinon.restore());

    after(() =>  request.close())

    it('hit api base url', async () => {
        const response = await request.get('/');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('greet', 'Hello!');
    });

    it('Should get server time', async () => {
        const response = await request.get('/server_time');

        expect(response.status).to.equal(200);
     //   expect(response.body).to.have.property('serverTime', Date.now());
    });

    it('should check mobile number exists case number not exists', async () => {
        let stub = sinon.stub(userProfileServices, 'checkMobileNumberExists').returns(null);
        const response = await request.get('/api/v1/user/mobile/exists?mobileNo=7777777777');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 200);
    });

    it('should check mobile number exists case number exists', async () => {
        let stub = sinon.stub(userProfileServices, 'checkMobileNumberExists').returns({userId: '123'});
        const response = await request.get('/api/v1/user/mobile/exists?mobileNo=7777777777');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 1003);
    })


    it('should check email exists case email not exists', async () => {
        let stub = sinon.stub(userServices, 'checkEmailExists').returns(null);
        const response = await request.get('/api/v1/user/email/exists?email=test@test.com');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 200);
    });

    it('should check email exists case email exists', async () => {
        let stub = sinon.stub(userServices, 'checkEmailExists').returns({userId:'123'});
        const response = await request.get('/api/v1/user/email/exists?email=test@test.com');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 1005);
    });

    it('should check username exists case username not exists', async () => {
        let stub = sinon.stub(userServices, 'checkUsernameExists').returns(null);
        const response = await request.get('/api/v1/user/username/exists?userName=test');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 200);
    });

    it('should check username exists case username exists', async () => {
        let stub = sinon.stub(userServices, 'checkUsernameExists').returns({userId:'123'});
        const response = await request.get('/api/v1/user/username/exists?userName=test');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 1004);
    });

 /!*   it('should get user purchase data', async () => {
        let stub = sinon.stub(userServices, 'checkUsernameExists').returns({userId:'123'});
        const response = await request.get('/api/v1/user/history/purchase?userName=test');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 1004);
    });*!/

    it('change password: new password and current password can not be same', async () => {
        let options={
            token:'token',
            userId:14,
            currentPassword:'12345678',
            newPassword:'12345678',
            confirmPassword:'12345678'
        }
        const response = await request.post('/api/v1/user/changePassword').send(options);

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 1001);
    });

    it('change password: new password and confirm password must be same', async () => {
        let options={
            token:'token',
            userId:14,
            currentPassword:'12345678',
            newPassword:'123456789',
            confirmPassword:'12345678'
        }
        const response = await request.post('/api/v1/user/changePassword').send(options);

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 1001);
    });

    it('change password: current password incorrect', async () => {
        let stub = sinon.stub(userServices, 'validateCurrentPassword').returns(null);
        let options={
            userId:14,
            currentPassword:'123456789',
            newPassword:'12345678',
            confirmPassword:'12345678'
        };

        const response = await request.post('/api/v1/user/changePassword').send(options);
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 1008);
    });

    it('change password: success', async () => {
        let stub = sinon.stub(userServices, 'validateCurrentPassword').returns({userId:14});
        let stub1 = sinon.stub(userServices, 'updatePassword').returns({userId:14});
        let options={
            userId:14,
            currentPassword:'123456789',
            newPassword:'12345678',
            confirmPassword:'12345678'
        };

        const response = await request.post('/api/v1/user/changePassword').send(options);
        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 200);
    });
});


//  "test": "./node_modules/mocha/bin/mocha test/!**!/!*",

/!* "test": "nyc --reporter=html --reporter=text mocha --recursive --exit"*!/
*/
