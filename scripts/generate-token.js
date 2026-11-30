const bcrypt = require('bcryptjs');

const token = process.argv[2] || 'SECRET_TOKEN_GPS001';

bcrypt.hash(token, 10).then(hash => {
  console.log('='.repeat(60));
  console.log('Device Token Hash Generator');
  console.log('='.repeat(60));
  console.log('\nPlain Token:', token);
  console.log('\nBcrypt Hash:', hash);
  console.log('\n' + '='.repeat(60));
  console.log('Gunakan hash ini di database untuk field tokenHash');
  console.log('Gunakan plain token di firmware ESP32');
  console.log('='.repeat(60));
}).catch(err => {
  console.error('Error generating hash:', err);
});
