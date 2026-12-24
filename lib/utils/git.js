const fs = require('fs');
const path = require('path');
const { commandSpawn } = require('./terminal');

const cloneRepo = async (repo, dest, branch = 'main') => {
	const args = ['clone', '--branch', branch, '--single-branch', '--', repo, dest];
	await commandSpawn('git', args);
	fs.rmSync(path.join(dest, '.git'), { recursive: true, force: true });
};

module.exports = {
	cloneRepo,
};
