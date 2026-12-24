const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { compile, writeFileToPath, createDirSync } = require('../lib/utils');

describe('template utils', () => {
	let tmpDir;

	before(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'yyh-utils-'));
	});

	after(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('compiles the vue component template with the given name', async () => {
		const result = await compile('vue-component.ejs', { name: 'HelloWorld' });
		assert.match(result, /m-HelloWorld/);
		assert.match(result, /<template>/);
	});

	it('creates nested directories and writes file content', async () => {
		const dir = path.join(tmpDir, 'nested', 'components');
		assert.equal(createDirSync(dir), true);
		assert.equal(fs.existsSync(dir), true);

		const filePath = path.join(dir, 'Demo.vue');
		await writeFileToPath(filePath, '<template>demo</template>\n');
		assert.equal(fs.readFileSync(filePath, 'utf8'), '<template>demo</template>\n');
	});
});

describe('git clone helper', () => {
	let tmpDir;
	let sourceRepo;

	before(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'yyh-clone-'));
		sourceRepo = path.join(tmpDir, 'source');
		fs.mkdirSync(sourceRepo);
		fs.writeFileSync(path.join(sourceRepo, 'README.md'), 'fixture\n');
		spawnSync('git', ['init', '-b', 'main'], { cwd: sourceRepo, encoding: 'utf8' });
		spawnSync('git', ['config', 'user.email', 'ci@example.com'], { cwd: sourceRepo });
		spawnSync('git', ['config', 'user.name', 'CI'], { cwd: sourceRepo });
		spawnSync('git', ['add', 'README.md'], { cwd: sourceRepo });
		spawnSync('git', ['commit', '-m', 'init'], { cwd: sourceRepo, encoding: 'utf8' });
	});

	after(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('clones a local repository into the destination folder', async () => {
		const { cloneRepo } = require('../lib/utils/git');
		const dest = path.join(tmpDir, 'cloned-app');
		await cloneRepo(sourceRepo, dest, 'main');
		assert.equal(fs.existsSync(path.join(dest, 'README.md')), true);
		assert.equal(fs.readFileSync(path.join(dest, 'README.md'), 'utf8'), 'fixture\n');
		assert.equal(fs.existsSync(path.join(dest, '.git')), false);
	});
});
