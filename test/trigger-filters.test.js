const test = require('node:test');
const assert = require('node:assert/strict');

const { buildHookFilters, sameFilters } = require('../dist/nodes/MemberArea/TriggerFilters.js');

test('a trigger without filters matches a hook the server returns with filters null', () => {
	assert.equal(sameFilters(null, buildHookFilters({})), true);
	assert.equal(sameFilters(undefined, buildHookFilters({ filter: [] })), true);
	assert.equal(sameFilters({}, buildHookFilters({})), true);
});

test('stored filters match the same filters in any order', () => {
	const wanted = buildHookFilters({
		filter: [
			{ path: 'course.id', value: 'a' },
			{ path: 'member.active', value: 'true' },
			{ path: 'course.id', value: 'b' },
		],
	});
	assert.deepEqual(wanted, { 'course.id': ['a', 'b'], 'member.active': true });
	assert.equal(sameFilters({ 'member.active': true, 'course.id': ['b', 'a'] }, wanted), true);
});

test('a hook with filters never matches a trigger without filters', () => {
	assert.equal(sameFilters({ 'course.id': 'a' }, buildHookFilters({})), false);
	assert.equal(sameFilters(null, buildHookFilters({ filter: [{ path: 'course.id', value: 'a' }] })), false);
});
