/**
 * Created by sumit on 1/31/2017.
 */


let call_uuid = '60f86974-0627-4703-8e80-09af6f4d4b2e0'
call_uuid = call_uuid.split('_')[0];
console.log(call_uuid);
var testword='ctl03_Tabs1';
var last5=testword.substr(-5); //Get 5 characters
var last1=testword.substr(-1); //Get 1 character

console.log(last5,last1);
    console.log(+Date.parse(new Date(1493753400)));

const Crypto=require('crypto');
console.log(Crypto.createHash('md5').update('a').digest('hex'));

var md5 = Crypto.createHash('md5').update('12345678').digest('hex');

console.log(Crypto.createHash('sha256').update('lalit@123').digest('hex'));
console.log("base64::::::::::::::::",Buffer.from("Hello World").toString('base64'))

let details=  [
    {
        "message": "\"userName\" is required",
        "path": [
            "userName"
        ],
        "type": "any.required",
        "context": {
            "key": "userName",
            "label": "userName"
        }
    }
]


let message = "child \"mobile\" fails because [\"mobile\" with value \"sfdsfs\" fails to match the required pattern: /^[0-9]{10}$/]"

console.log(new Date().toISOString().slice(0, 19).replace('T', ' '));