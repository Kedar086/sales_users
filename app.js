const dotenv = require('dotenv')
const path = require('path');
dotenv.config({ path: path.resolve(__dirname, './.env') })
const responseCode = require("./server/utils/response-code");
const responseMessage = require("./server/utils/response-message");
const { asyncLocalStorage } = require('./server/utils/async-local-storage');
const uuid = require('uuid');
let apm;
// commenting for now kedar by kedar
// if (process.env.IS_APM_ACTIVE === "YES") {
//   apm = require("elastic-apm-node").start({
//     // Allowed characters: a-z, A-Z, 0-9, -, _, and space
//     serviceName: "poker_ms_user",
//     environment: process.env.ELASTIC_ENV,
//     // environment: 'development/testing/production',
//     captureBody: "all",
//     secretToken: process.env.ELASTIC_APM_SECRET_TOKEN,
//     serverUrl: process.env.ELASTIC_APM_SERVER_URL,
//   });
// }
// const audit = require('@itteam/delta-audit-logs').start({
//   serviceName: 'node-user',
//   mongoDbUrl: process.env.MONGO_URL_LOGS,
//   serviceToken: process.env.AUDIT_PACKAGE_TOKEN,
//   caching: true, //defalut: false
//   maxCachingLimit: 100,  // default:5
//   //dailyLogCollection: default: true
//   active: process.env.IS_AUDIT_LOG_ACTIVE === 'YES'
// });
// commenting for now kedar by kedar
// Add this to the VERY top of the first file loaded in your app
// var apm = require('elastic-apm-node').start({
//   // Allowed characters: a-z, A-Z, 0-9, -, _, and space
//   serviceName: 'poker_ms_user',
//   environment: process.env.ELASTIC_ENV,
//  // environment: 'development/testing/production',
//   captureBody: 'all',
//   secretToken: process.env.ELASTIC_APM_SECRET_TOKEN,
//   serverUrl: process.env.ELASTIC_APM_SERVER_URL
// });
// commenting for now kedar by kedar
var createError = require("http-errors");
var express = require("express");
var cors = require("./server/utils/cors");
var cookieParser = require("cookie-parser");
var router = require("./server/routes/index");
const CONFIG_PARMS = require("./bin/config");
const helmet = require("helmet");
const noCache = require('nocache');
var addRequestId = require("express-request-id")();

var compression = require("compression");
var app = express();
app.use(addRequestId);
app.use(compression());
app.use(helmet());
app.use(noCache());
//app.set('trust proxy', true); // 🛡️ Trust real IP from NGINX/Ingress

if(process.env.IS_REQUESTLOG_ACTIVE === 'YES') {
  app.use((req, res, next) => {
    const requestId = uuid.v4();
    asyncLocalStorage.run(new Map(), async () => {
      asyncLocalStorage.getStore().set('requestId', requestId);
      next();
    });
  });  
}

// commenting for now kedar by kedar
// if(audit && audit.isStarted()) {
//   console.log(audit.isStarted(), 'started-----');
//   app.use(audit.middleware.connect());
// }
// commenting for now kedar by kedar

if (CONFIG_PARMS.isSwaggerAPI) {
  //swagger integration
  let swaggerUi = require("swagger-ui-express");
  let swaggerDocumentBkp = require("./swagger-bkp.json");
  let swaggerDocument = require("./swagger.json");
  app.use(
    "/game/v1/user/api-docs-bkp",
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocumentBkp)
  );
  app.use(
    "/game/v1/user/api-docs",
    swaggerUi.serve,
    swaggerUi.setup(swaggerDocument)
  );
}

cors(app);

app.use(express.json());
app.use(
  express.urlencoded({
    extended: true,
  })
);
app.use(cookieParser());


app.get("/", function (req, res) {
  // body...
  res.send({
    greet: "Hello!",
    msg: "Welcome to the User.",
  });
});
router(app);

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get("env") === "development" ? err : {};

  // render the error page
  res.status(err.status || 500);
  if (err.status == responseCode.ENTITY_PARSE_FAILED && err.type == 'entity.parse.failed') {
    err.message = responseMessage[responseCode.ENTITY_PARSE_FAILED];
    res.json({
      code: err.status,
      message: err.message,
      data: {}
    });
    return;
  } else if (err.status == responseCode.ENTITY_TOO_LARGE && err.type == 'entity.too.large') {
    err.message = responseMessage[responseCode.ENTITY_TOO_LARGE];
    res.json({
      code: err.status,
      message: err.message,
      data: {}
    });
    return;
  }
  res.json({
    code: err.status,

    message: "Some Internal Error",
    data: {}
  });
  // res.render('error');
});

module.exports = app;
