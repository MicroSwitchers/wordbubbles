// Checks every inline <script> in index.html for syntax errors: node check_js.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');

let failed = false;
for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    const line = html.slice(0, match.index).split('\n').length;
    try {
        new vm.Script(match[1], { filename: 'index.html', lineOffset: line - 1 });
        console.log(`✅ Script at line ${line}: no syntax errors`);
    } catch (e) {
        failed = true;
        console.log(`❌ Script at line ${line}:\n${e.stack}`);
    }
}
process.exitCode = failed ? 1 : 0;
