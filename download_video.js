const https = require('https');
const fs = require('fs');
const path = require('path');

const url = 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/1080/Big_Buck_Bunny_1080_10s_5MB.mp4';
const dest = path.join(__dirname, 'images', 'pets', 'hero_animal_3d.mp4');

const file = fs.createWriteStream(dest);

const options = {
  headers: {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  }
};

https.get(url, options, function(response) {
  if (response.statusCode === 200 || response.statusCode === 206) {
    response.pipe(file);
    file.on('finish', function() {
      file.close(() => console.log('Download complete!'));
    });
  } else {
    console.error('Download failed with status:', response.statusCode);
  }
}).on('error', function(err) {
  fs.unlink(dest, () => {});
  console.error('Error:', err.message);
});
