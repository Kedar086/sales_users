const maxmind = require('maxmind');

/*console.log("hrrrrrrrrr")
maxmind.open('/home/lalit/Downloads/geoip/GeoLite2-City.mmdb', function(err, cityLookup)  {

    console.log(err,cityLookup);
    let ip ='119.82.64.194'
    const city = cityLookup.get(ip);
    console.log("subdivisions:::::::",city)
    if (city) {
        const subdivisions = city.subdivisions;
        console.log("subdivisions:::::::",subdivisions,city)

        /!*       if (subdivisions) {
                   for (const i = 0; i < subdivisions.length; i++) {
                       const lst = _.partition(constant.states, function (o) {
                           return o === subdivisions[i].names.en.toUpperCase();
                       });

                       if (lst[0] && lst[0].length > 0) {
                           isBlocked = true;
                           break;
                       }
                   }
               }*!/

    }
});*/
 async function getFuv () {
    try {
        ip ='111.119.208.98';
        console.log("sdfdsfsdfsdf:::::::")
        const cityLookup = await maxmind.open( '/home/lalit/Downloads/geoip/GeoLite2-City.mmdb');
        const city = cityLookup.get(ip);
        if (city) {
            const state = city.subdivisions[0].names.en;
            const country = city.country.names.en;
            const city1 = city.city.names.en;
          //  console.log("city:::::::",city)
            console.log("state:::::::",state)
            console.log("city:::::::",city1)
            console.log("country:::::::",country)


            /*       if (subdivisions) {
                       for (const i = 0; i < subdivisions.length; i++) {
                           const lst = _.partition(constant.states, function (o) {
                               return o === subdivisions[i].names.en.toUpperCase();
                           });

                           if (lst[0] && lst[0].length > 0) {
                               isBlocked = true;
                               break;
                           }
                       }
                   }*/

        }


    } catch (error) {

    }
}

getFuv()
