/*  SOURCE HOST */


const MongoClient = require('mongoose');
//const dbUrl = "mongodb://admin:admin@192.168.3.208:27017/?authSource=admin&readPreference=primary";
const dbUrl = "mongodb://devmongouser:DeUVrx4ncMJmr9VJ@devdb0.a52p.private:27017,devdb1.a52p.private:27017,devdba.a52p.private:27017/?replicaSet=rs0&authSource=admin";

async function mongoConnect() {
    let db;
    try {
        db = await MongoClient.connect(dbUrl, { 
            useUnifiedTopology: true 
        });
        console.log("dbUrl:  ",dbUrl);
        console.log('SOURCE: Mongodb connected.....');
    } catch (error) {
        console.log("dbUrl:  erro ",dbUrl);

        console.log(error);
    }
    return db;
}

mongoConnect()