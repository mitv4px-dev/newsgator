const https = require('https');

const url = 'https://framagz.framer.media/';

https.get(url, (res) => {
  let data = '';
  
  res.on('data', (chunk) => {
    data += chunk;
  });
  
  res.on('end', () => {
    console.log('HTML Content:');
    console.log(data);
  });
}).on('error', (err) => {
  console.error('Error:', err.message);
});
