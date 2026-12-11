const jwt = require('jsonwebtoken');
const fs   = require('fs');
let tokenValue = {
    dn : "sumitsingla987987",
    id: '121942sdfsdfs',
    ph: '1118225670',
    pah: null,
    ut: '1fe5cbd9c9b0f931acf4ed66bfc782d2',
    exp: 1629187295 
};
// let token = jwt.sign(tokenValue, "halaplay#123");

// console.log("token:  ", token);


 let token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJkbiI6InZzYXJlZW4yNCIsImlkIjoiNjFjMTRjNmE1MTMyMWEyY2Y2YmY0NmI4IiwicGgiOiI5MDIzNTA4OTcwIiwidXQiOiJleUowZVhBaU9pSktWMVFpTENKaGJHY2lPaUpJVXpJMU5pSjkuSWpZeFl6RTBZelpoTlRFek1qRmhNbU5tTm1KbU5EWmlPQ0kudkR3TG85dDJqSXZoV2EwcDlxSTJER3lHTzJ3T0VjU2ZneDUxRWFFNWFhQSIsImlhdCI6MTY0NzQxNjIxMn0.VpRwGZiz5GtyC2bvtvS1WgNJFrfB0ahljUddkxV1wEo'
 let decode = jwt.decode(token);
 console.log("decode:  ", decode);
 let dd11= jwt.verify(token, "halaplay#123");

