const fs = require('fs');
const path = require('path');

const dir = __dirname;
const files = fs.readdirSync(dir);

const regex = /cursor:\s*none\s*!important;?/gi;

files.forEach(file => {
  if (file.endsWith('.html') || file.endsWith('.css')) {
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    
    if (regex.test(content)) {
      content = content.replace(regex, '/* cursor restored */');
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Restored cursor in', file);
    }
  }
});
