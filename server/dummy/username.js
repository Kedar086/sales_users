let userName = 's.d..s+d   ';
userName = userName.replace(/\+/g, "-");
userName = userName.replace(/\./g, "-");
userName = userName.replace(/\s+/g, "-");
console.log(userName);