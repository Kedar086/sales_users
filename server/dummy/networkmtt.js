let nid = '2';
let networkId = 2
let networkIdArr = nid.split(',');
console.log(networkIdArr);
console.log(networkIdArr.includes(networkId+''));
networkId =networkId + '';
console.log(networkIdArr.includes(networkId));

                if(networkId != 0 && ! networkIdArr.includes(networkId)){
                    console.log('not display');

                }