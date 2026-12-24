const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const CLI = path.resolve(__dirname, '..', 'index.js');
const PKG = require('../package.json');

function runCli(args, options = {}) {
	return spawnSync(process.execPath, [CLI, ...args], {
		encoding: 'utf8',
		...options,
	});
}

describe('CLI smoke', () => {
	it('prints help with create and addcomp commands', () => {
		const result = runCli(['--help']);
		assert.equal(result.status, 0, result.stderr);
		assert.match(result.stdout, /create\|c <project>/);
		assert.match(result.stdout, /addcomp <name>/);
		assert.match(result.stdout, /-d, --dest <dest>/);
	});

	it('prints the package version', () => {
		const longFlag = runCli(['--version']);
		assert.equal(longFlag.status, 0, longFlag.stderr);
		assert.equal(longFlag.stdout.trim(), PKG.version);

		const shortFlag = runCli(['-v']);
		assert.equal(shortFlag.status, 0, shortFlag.stderr);
		assert.equal(shortFlag.stdout.trim(), PKG.version);
	});
});

describe('CLI addcomp', () => {
	let tmpDir;

	before(() => {
		tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'yyh-cli-'));
	});

	after(() => {
		fs.rmSync(tmpDir, { recursive: true, force: true });
	});

	it('creates a Vue component from the ejs template in the default folder', () => {
		const result = runCli(['addcomp', 'UserCard'], { cwd: tmpDir });
		assert.equal(result.status, 0, result.stderr + result.stdout);

		const filePath = path.join(tmpDir, 'src', 'components', 'UserCard.vue');
		assert.equal(fs.existsSync(filePath), true);
		const content = fs.readFileSync(filePath, 'utf8');
		assert.match(content, /m-UserCard/);
		assert.match(content, /<script setup><\/script>/);
	});

	it('writes the component into the destination folder from -d', () => {
		const dest = path.join(tmpDir, 'custom-dest');
		const result = runCli(['addcomp', 'NavBar', '-d', dest], { cwd: tmpDir });
		assert.equal(result.status, 0, result.stderr + result.stdout);

		const filePath = path.join(dest, 'NavBar.vue');
		assert.equal(fs.existsSync(filePath), true);
		const content = fs.readFileSync(filePath, 'utf8');
		assert.match(content, /m-NavBar/);
	});
});
