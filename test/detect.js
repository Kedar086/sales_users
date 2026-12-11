var MobileDetect = require('mobile-detect');

let md = new MobileDetect('Mozilla/5.0 (iPhone; CPU iPhone OS 15_4_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148');
console.log(md.os());
console.log(md.mobile());
console.log(md.phone());