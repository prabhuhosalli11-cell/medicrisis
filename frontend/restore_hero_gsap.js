const fs = require('fs');

let c = fs.readFileSync('team.html', 'utf8');

const targetStr = `    gsap.to('.navbar', { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' });`;

const replaceStr = `    gsap.to('.navbar', { y: 0, opacity: 1, duration: 0.4, ease: 'power3.out' });

    const tl = gsap.timeline({ delay: 0.2 });
    tl.to('#hero-tag', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' })
      .to(heroTitle.chars, { y: '0%', opacity: 1, duration: 1, stagger: 0.04, ease: 'back.out(1.2)' }, '-=0.6')
      .to('#hero-desc', { opacity: 1, y: 0, duration: 1, ease: 'power3.out' }, '-=0.6');`;

if (c.includes(targetStr) && !c.includes('tl.to(\'#hero-tag\'')) {
    c = c.replace(targetStr, replaceStr);
    fs.writeFileSync('team.html', c);
    console.log('Restored hero animation successfully.');
} else {
    console.log('Hero animation already exists or target string not found.');
}
