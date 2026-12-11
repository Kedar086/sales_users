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

const {purchaseTransactionServices,redeemHistoryServices,userTdsServices,bonusHistoryServices} = require('../server/user-history/services');


describe('UserHistory', () => {
    before(async () => {
        request = chai.request(server).keepOpen()
    })

    afterEach(() => sinon.restore());

    after(() => request.close())

    it('should get user purchase data', async () => {
        let stub = sinon.stub(purchaseTransactionServices, 'getPurchaseTransactionHistory').returns({record: '123',game:'game'});
        const response = await request.get('/api/v1/user/history/purchase?userId=14');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 200);
    });

    it('should get user redeem data', async () => {
        let stub = sinon.stub(redeemHistoryServices, 'getRedeemHistory').returns({record: '123',game:'game'});
        const response = await request.get('/api/v1/user/history/redeem?userId=14');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 200);
    });

    it('should get user tds data', async () => {
        let stub = sinon.stub(userTdsServices, 'getTDSSummary').returns({record: '123',game:'game'});
        const response = await request.get('/api/v1/user/history/tds?userId=14');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 200);
    });

    it('should get user bonus data', async () => {
        let stub = sinon.stub(bonusHistoryServices, 'getBonusHistory').returns([]);
        const response = await request.get('/api/v1/user/history/bonus?userId=14');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 200);
    });
});


//  "test": "./node_modules/mocha/bin/mocha test/!**!/!*",

/!* "test": "nyc --reporter=html --reporter=text mocha --recursive --exit"*!/
*/
