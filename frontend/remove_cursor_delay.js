const fs = require('fs');
const path = require('path');

const dir = __dirname;
const files = fs.readdirSync(dir);

files.forEach(file => {
  if (file.endsWith('.html') || file.endsWith('.js')) {
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    // 1. Remove gsap.ticker.add for vrCursor
    // e.g. 
    const tickerRegex1 = /gsap\.ticker\.add\(\(\)\s*=>\s*\{\s*gsap\.set\(vrCursor,\s*\{.*?\}\);\s*\}\);/g;
    if (tickerRegex1.test(content)) {
      content = content.replace(tickerRegex1, '');
      modified = true;
    }

    // 2. Put gsap.set directly inside the mousemove listener
    // e.g. addEventListener('mousemove', e => { cx = e.clientX; cy = e.clientY; vrCursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`; });
    // We want to append gsap.set(...) inside that function.
    // If it's `cx = e.clientX; cy = e.clientY; vrCursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;` we can replace it.
    const mousemoveRegex = /cx\s*=\s*e\.clientX;\s*cy\s*=\s*e\.clientY;/g;
    if (mousemoveRegex.test(content)) {
      content = content.replace(mousemoveRegex, 'cx = e.clientX; cy = e.clientY; vrCursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`; vrCursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;');
      modified = true;
    }

    // 3. Remove CSS transitions on the cursor and its children
    const transitionRegex = /transition:\s*.*?0\.\d+s.*?;/g;
    // But we only want to do it in CSS rules related to vr-cursor...
    // To be safe, let's just do a string replacement for the exact transition lines inside #vr-cursor styles
    if (content.includes('transition: none;')) {
      content = content.replace(/transition:\s*width 0\.3s,\s*height 0\.3s;/g, 'transition: none;');
      modified = true;
    }
    if (content.includes('transition: all 0.3s;')) {
      // In CSS, replace this. It might hit other things, but usually it's just the cursor.
      // Let's refine it:
      content = content.replace(/#vr-cursor(.*?)\s*transition:\s*all 0\.3s;/g, '#vr-cursor$1 transition: none;');
      modified = true;
    }

    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log('Removed delay/ease from', file);
    }
  }
});
