const fs = require('fs');
const svg = fs.readFileSync('c:/Users/yaksh/OneDrive/Desktop/devd/app/assets/icon.svg', 'utf8');

// Write iconSvgXml.js
const content = `// Auto-generated vector asset from app/assets/icon.svg
export const ICON_SVG_XML = ${JSON.stringify(svg)};
export default ICON_SVG_XML;
`;

fs.writeFileSync('c:/Users/yaksh/OneDrive/Desktop/devd/app/assets/iconSvgXml.js', content, 'utf8');
console.log('Successfully generated iconSvgXml.js, size:', fs.statSync('c:/Users/yaksh/OneDrive/Desktop/devd/app/assets/iconSvgXml.js').size);

