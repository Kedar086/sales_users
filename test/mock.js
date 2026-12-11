/*
'use strict';

const sinon = require('sinon');
const repo = require('../../models');
const assert = require('assert');

const data = require('../data');  // input data
const { validPostData, validPutData, validPutDataWithAmount, userData,statusMapping ,reserveCoverage} = data.reserveData;
const Service = require('../../services/reserveService');
const mockLogger = {
    info: () => this,
    warn: () => this,
    error: () => this
};
const mockConfig = {
    skipValidations: true
}
function restoreStub(...stub) {
    for (let k = 0; k < stub.length; k++) {
        stub[k].restore();
    }
}
const reserveService = Service(repo.sequelize, mockLogger,  {skipValidations: true}); //
const resServiceWithValidation = Service(repo.sequelize, mockLogger, {skipValidations: false} );
describe('Reserve service GET RESERVE By ID test cases skipping validations', () => {
    it('should return reserve with reserveCoverage', (done) => {
        const stub1 = sinon.stub(repo.sequelize.model('Reserve'), 'findByPk').returns({ dev: 'reserve info', isOpen: true, openedBy: 'user', dataValues: {} });
        const stub2 = sinon.stub(repo.sequelize.model('ReserveCoverage'), 'get').returns({ dev: 'coverage info' });
        reserveService.getReserve(2, 'user').then(res => {
            assert(res.reserve.dev === 'reserve info');
            assert(res.reserveCoverage.dev === 'coverage info');
            restoreStub(stub1, stub2);
            done();
        });
    });
})
*/
