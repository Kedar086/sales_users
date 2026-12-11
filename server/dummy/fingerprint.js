let deviceStr = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/101.0.4951.54 Safari/537.36###768x1366x24###-330###true###true';


function getUDId(){
    return function(e){
        for(var n=5381,t=e.length;t--;)
        {
            n=33*n^e.charCodeAt(t);
            console.log('e.charCodeAt(t)==',n);   
        }    
        console.log(n);        
            return n>>>0
        }(deviceStr
            )}


       console.log( getUDId());



        // [navigator.userAgent,[screen.height,screen.width,screen.colorDepth].join("x"),
        //     (new Date).getTimezoneOffset(),
        //     !!window.sessionStorage,!!window.localStorage
        // ].join("###")