const { commandSpawn } = require('./terminal');

const cloneRepo = async (repo, dest, branch = 'main') => {
	const args = ['clone', '--branch', branch, '--single-branch', repo, dest];
	await commandSpawn('git', args);
};

module.exports = {
	cloneRepo,
};
