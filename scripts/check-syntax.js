const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const files = [];

function walk(dir) {
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const fullPath = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			if (entry.name === 'node_modules' || entry.name === '.git') {
				continue;
			}
			walk(fullPath);
			continue;
		}
		if (entry.isFile() && entry.name.endsWith('.js')) {
			files.push(fullPath);
		}
	}
}

walk(root);

let failed = false;
for (const file of files) {
	const result = spawnSync(process.execPath, ['--check', file], {
		encoding: 'utf8',
	});
	if (result.status !== 0) {
		failed = true;
		process.stderr.write(result.stderr || `Syntax check failed: ${file}\n`);
	}
}

if (failed) {
	process.exit(1);
}

console.log(`Checked syntax for ${files.length} JavaScript files.`);
