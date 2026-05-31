const fs = require('fs');
const path = require('path');

const files = ['index.html', 'demo.html'];

files.forEach(file => {
  const filePath = path.join(__dirname, file);
  let content = fs.readFileSync(filePath, 'utf8');

  // Replace CSS
  content = content.replace('.loading-lines rect:nth-child(-n+8) {', '.loading-lines rect:nth-child(-n+6) {');
  content = content.replace('.loading-lines rect:nth-child(-n+8):nth-child(even) {', '.loading-lines rect:nth-child(-n+6):nth-child(even) {');

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated ${file}`);
});
