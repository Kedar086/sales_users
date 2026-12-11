// 'use strict';

// const chai = require('chai');
// const chaiHttp = require('chai-http');
// const sinon = require('sinon');
// const sinonChai = require('sinon-chai');
// const server = require('../bin/www');

// chai.should();
// chai.use(chaiHttp);
// chai.use(sinonChai);

// const expect = chai.expect;
// let request;

// const {
//     userLoginServices
// } = require('../server/user-master/services');

// function restoreStub(...stub) {
//     for (let k = 0; k < stub.length; k++) {
//         stub[k].restore();
//     }
// }


// describe('UserLogin', () =>{
//     before(async () => {
//         request= chai.request(server).keepOpen()
//     })

//     afterEach(() => sinon.restore());

//     after(() =>  request.close())

//     it('user should get logged in', async () => {
//         let options = {
//             userName: 'mohit',
//             password: '123456789',
//         }
//         let stub = sinon.stub(userLoginServices, 'authenticate').returns({userId:'14'});
//         const response = await request.post('/api/v1/user/login').send(options);
//         expect(response.status).to.equal(200);
//         expect(response.body).to.have.property('code', 200);
//         expect(response.body.data).to.have.property('accessToken');
//     });
// });


// //  "test": "./node_modules/mocha/bin/mocha test/**/*",

// /* "test": "nyc --reporter=html --reporter=text mocha --recursive --exit"*/
