// import http from 'http';  
const http = require('http');
const oneLiner = require('one-liner-joke');

http.createServer((req, res) => {
    const joke = oneLiner.getRandomJoke().body;
    console.log(joke);
    res.end(joke);
}).listen(1001);

