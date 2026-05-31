const fs = require('fs');
const path = require('path');

const dir = __dirname;
const files = fs.readdirSync(dir);

files.forEach(file => {
  if (file.endsWith('.html') && file !== 'index.html') {
    const filePath = path.join(dir, file);
    let content = fs.readFileSync(filePath, 'utf8');
    let modified = false;

    // 1. Shader uniforms
    const oldUniforms = `uniform float uTime; uniform vec2 uMouse,uResolution; varying vec2 vUv;`;
    const newUniforms = `uniform float uTime; uniform vec2 uMouse,uResolution; uniform float uIsLQ; varying vec2 vUv;`;
    if (content.includes(oldUniforms)) {
      content = content.replace(oldUniforms, newUniforms);
      modified = true;
    }

    // 2. Fragment shader gl_FragColor logic
    const oldFragColor = `gl_FragColor=vec4(mix(bg,ln,o*la),1.);`;
    const newFragColor = `float alpha = 1.0;
  if (uIsLQ > 0.5) {
     alpha = 0.15 + smoothstep(12.0, 0.0, dm) * 0.4;
  }
  gl_FragColor=vec4(mix(bg,ln,o*la), alpha);`;
    if (content.includes(oldFragColor)) {
      content = content.replace(oldFragColor, newFragColor);
      modified = true;
    }

    // 3. Renderer alpha & clearColor
    const oldRenderer = /new THREE\.WebGLRenderer\(\{\s*canvas(.*?)\}\);/;
    if (oldRenderer.test(content) && !content.includes('alpha: true')) {
      content = content.replace(oldRenderer, (match, p1) => {
        return `new THREE.WebGLRenderer({ canvas${p1}, alpha: true });\n    renderer.setClearColor(0x000000, 0);`;
      });
      modified = true;
    }

    // 4. Material uniforms
    const oldMatUniforms = `uniforms: { uTime: { value: 0 }, uMouse: { value: new THREE.Vector2() }, uResolution: { value: new THREE.Vector2(innerWidth, innerHeight) } }`;
    const newMatUniforms = `uniforms: { uTime: { value: 0 }, uMouse: { value: new THREE.Vector2() }, uResolution: { value: new THREE.Vector2(innerWidth, innerHeight) }, uIsLQ: { value: document.documentElement.classList.contains('lq-mode') ? 1.0 : 0.0 } }`;
    if (content.includes(oldMatUniforms)) {
      content = content.replace(oldMatUniforms, newMatUniforms);
      modified = true;
    }

    // 5. Material transparency
    if (content.includes('depthTest: false }') && !content.includes('transparent: true')) {
      content = content.replace('depthTest: false }', 'depthTest: false, transparent: true }');
      modified = true;
    }

    // 6. Event listener
    if (content.includes('const clock = new THREE.Clock();') && !content.includes('performanceModeChanged')) {
      content = content.replace('const clock = new THREE.Clock();', `const clock = new THREE.Clock();
    window.addEventListener('performanceModeChanged', (e) => {
      mat.uniforms.uIsLQ.value = e.detail.isHQ ? 0.0 : 1.0;
    });`);
      modified = true;
    }

    if (modified) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated GLSL HQ/LQ logic in ${file}`);
    }
  }
});
