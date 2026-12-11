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

const {rawQueriesDao, loyaltyDao} = require('../server/user-account/dao-manager');


describe('UserAccount', () => {
    before(async () => {
        request = chai.request(server).keepOpen()
    })

    afterEach(() => sinon.restore());

    after(() => request.close());

    it('should return error Invalid Params for user account info', async () => {

        const response = await request.get('/api/v1/user/account/info');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 1001);
    });

    it('should get user account info', async () => {
        let stub = sinon.stub(rawQueriesDao, 'getAccountDetails').returns({record: '123', game: 'game'});
        let stub1 = sinon.stub(loyaltyDao, 'findOne').returns({record: '123', game: 'game'});

        const response = await request.get('/api/v1/user/account/info?userId=14');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 200);
    });

    it('should return error Invalid Params for ticket info', async () => {

        const response = await request.get('/api/v1/user/ticket/info');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 1001);
    });

    it('should get user ticket info', async () => {

        let stub = sinon.stub(rawQueriesDao, 'getTicketInfo').returns({record: '123', game: 'game'});
        const response = await request.get('/api/v1/user/ticket/info?userId=14');

        expect(response.status).to.equal(200);
        expect(response.body).to.have.property('code', 200);
    });

});


//  "test": "./node_modules/mocha/bin/mocha test/**/*",

/* "test": "nyc --reporter=html --reporter=text mocha --recursive --exit"*/
