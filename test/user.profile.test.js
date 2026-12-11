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



function restoreStub(...stub) {
    for (let k = 0; k < stub.length; k++) {
        stub[k].restore();
    }
}


describe('UserProfile', () =>{
    before(async () => {
        request= chai.request(server).keepOpen()
    })

    afterEach(() => sinon.restore());

    after(() =>  request.close())

    it('should get user profile data', async () => {
        //let stub = sinon.stub(userServices, 'checkUsernameExists').returns({userId:'123'});
        const response = await request.get('/api/v1/user/profile?userId=14');
        expect(response.body).to.have.property('code', 200);
    });
});


//  "test": "./node_modules/mocha/bin/mocha test/!**!/!*",

/!* "test": "nyc --reporter=html --reporter=text mocha --recursive --exit"*!/
*/
