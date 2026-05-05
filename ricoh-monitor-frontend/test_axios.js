const axios = require('axios');

const api = axios.create({
  baseURL: 'http://localhost:8081/api',
});

console.log(api.getUri({ url: '/printers' }));
console.log(api.getUri({ url: 'printers' }));
