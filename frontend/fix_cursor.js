const fs = require('fs');
const path = require('path');

const dir = __dirname;
const files = fs.readdirSync(dir);

const searchStr = "vrCursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;";
const replaceStr = "vrCursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;";

files.forEach(file => {
  if (file.endsWith('.html') || file.endsWith('.js')) {
    const filePath = path.join(dir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    if (content.includes(searchStr)) {
      const newContent = content.split(searchStr).join(replaceStr);
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log('Fixed cursor centering in', file);
    }
  }
});
