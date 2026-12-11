var mysql      = require('mysql');
var connection = mysql.createConnection({
  host     : '192.168.3.209',
  user     : 'root',
  password : 'igame#123',
  database : 'cardplay'
});
 
connection.connect();
 
connection.query('SELECT 1 + 1 AS solution', function (error, results, fields) {
  if (error) {
    console.log('The error is: ', error);
  };
  console.log('The solution is: ', results[0].solution);
});
 
connection.end();