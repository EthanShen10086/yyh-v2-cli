const { vueRepo, vueRepoBranch } = require('../config/repo-config');
const { commandSpawn, commandSpawn2 } = require('../utils/terminal');
const { cloneRepo } = require('../utils/git');
const open = require('open');
const { compile, writeFileToPath, createDirSync } = require('../utils');
const path = require('path');

const createProjectAction = async (project) => {
	await cloneRepo(vueRepo, project, vueRepoBranch);
	await commandSpawn('pnpm', ['install'], { cwd: `./${project}` });
	const serveProcess = commandSpawn2('pnpm', ['run', 'serve'], {
		cwd: `./${project}`,
	});
	serveProcess.stdout.on('data', (data) => {
		const output = data.toString();
		const match = output.match(/http:\/\/localhost:\d+/);
		if (match) {
			const url = match[0];
			console.log(`Opening browser at ${url}`);
			open(url);
		}
	});

	serveProcess.stderr.on('data', (data) => {
		console.error(`Error: ${data.toString()}`);
	});

	serveProcess.on('close', (code) => {
		console.log(`pnpm run serve process exited with code ${code}`);
	});
};

const createComponentsAction = async (name, dest) => {
	const result = await compile('vue-component.ejs', { name });
	if (createDirSync(dest)) {
		const targetPath = path.resolve(dest, `${name}.vue`);
		await writeFileToPath(targetPath, result);
	}
};

module.exports = {
	createProjectAction,
	createComponentsAction,
};
