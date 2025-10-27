const bcrypt = require('bcrypt');

async function generateHash() {
  const password = 'password';
  const hash = await bcrypt.hash(password, 10);
  
  console.log('\n=== Generate Password Hash ===\n');
  console.log('Password:', password);
  console.log('Hash:', hash);
  console.log('\n=== SQL Command ===\n');
  console.log(`UPDATE users SET password = '${hash}';`);
  console.log('');
}

generateHash();