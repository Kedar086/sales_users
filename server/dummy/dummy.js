const csv = require('csv-parser');
const fs = require('fs');
const utils = require('../utils/utils');
//const filepath = "/home/lalit/Downloads/1603194461user_info.csv"
const filepath = "/home/lalit/Downloads/bb5.csv"

let txnData = []

fs.createReadStream(filepath)
    .on('error', () => {
        // handle error
        console.log("error")
    })

    .pipe(csv())
    .on('data',async (row) => {
        let apiParams = {
            'userId' : row.user_id,
            'bonusCode' : row.deposit_code,
            'amount' : row.amount,
            'purchaseFrom' : 'poker',
            'platform' : row.txn_from_site,
            'payment_mode' : row.payment_mode,
            'txnHistoryId' : row.id
        };
    //    console.log("row: ",row);
        console.log("apiParams: ",apiParams);
        txnData.push(apiParams)

    })

    .on('end', async() => {
        console.log("start",txnData[0], txnData[txnData.length -1]);
        for (let i =0 ;  i < txnData.length; i ++) {
            console.log("i:  ", i);
           let grantBonusCodeBenefits = await utils.post("https://api.igame.com/game/v1/bonus/code/grant", txnData[i])
            console.log("grantBonusCodeBenefits: ",grantBonusCodeBenefits)

        }
        console.log("Done");
    })