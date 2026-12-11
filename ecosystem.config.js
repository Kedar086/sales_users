module.exports = {
  apps : [{
    name: "user",
    script: "./bin/www",
    log_date_format : "YYYY-MM-DD-HH:mm:ss",
    exec_mode: 'cluster',
    instances: 1
  }]
}
