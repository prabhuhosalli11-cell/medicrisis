const fs = require('fs');
const path = require('path');

const dir = __dirname;
const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));

const injection = `
  <!-- Perf Mode Styles -->
  <link rel="stylesheet" href="hq-mode.css">
  <link rel="stylesheet" href="lq-mode.css">
  <!-- Perf Initialization -->
  <script type="module">
    import { getPerfMode, applyPerfMode } from './perf.js';
    
    // Quick synchronous check to avoid unstyled flash
    try {
      const stored = localStorage.getItem('medicrisis_perf_mode');
      if (stored === 'HQ') document.documentElement.classList.add('hq-mode');
      else if (stored === 'LQ') document.documentElement.classList.add('lq-mode');
    } catch(e) {}

    // Async heuristic check if no stored preference (or to validate)
    getPerfMode().then(isHQ => {
      applyPerfMode(isHQ);
    });
  </script>
`;

files.forEach(file => {
  const filePath = path.join(dir, file);
  let content = fs.readFileSync(filePath, 'utf8');
  
  if (!content.includes('perf.js')) {
    content = content.replace('</head>', injection + '</head>');
    fs.writeFileSync(filePath, content, 'utf8');
    console.log('Injected into', file);
  } else {
    console.log('Already injected into', file);
  }
});
