const test = require('node:test');
const assert = require('node:assert/strict');

const {
	memberAreaApiRequestAllItems,
	toOptions,
} = require('../dist/nodes/MemberArea/GenericFunctions.js');

function pagedContext(pages) {
	const calls = [];
	return {
		calls,
		getNodeParameter: () => 'apiKey',
		getCredentials: async () => ({ apiKey: 'mak_test', baseUrl: 'https://api.example.test/v1/' }),
		getNode: () => ({ name: 'MemberArea' }),
		helpers: {
			httpRequestWithAuthentication: async (_type, options) => {
				calls.push(options);
				return pages[options.qs.page - 1];
			},
		},
	};
}

test('all items are collected across every page the meta block announces', async () => {
	const ctx = pagedContext([
		{ data: [{ id: 'a' }, { id: 'b' }], meta: { page: 1, last_page: 3 } },
		{ data: [{ id: 'c' }], meta: { page: 2, last_page: 3 } },
		{ data: [{ id: 'd' }], meta: { page: 3, last_page: 3 } },
	]);

	const items = await memberAreaApiRequestAllItems.call(ctx, 'GET', '/tags', {}, { search: 'x' });

	assert.deepEqual(items.map((item) => item.id), ['a', 'b', 'c', 'd']);
	assert.equal(ctx.calls.length, 3);
	assert.equal(ctx.calls[0].url, 'https://api.example.test/v1/tags');
	assert.deepEqual(ctx.calls[2].qs, { search: 'x', page: 3, per_page: 100 });
});

test('paging stops after one request when the response has no meta block', async () => {
	const ctx = pagedContext([{ data: [{ id: 'a' }] }, { data: [{ id: 'never' }] }]);

	const items = await memberAreaApiRequestAllItems.call(ctx, 'GET', '/roles');

	assert.deepEqual(items, [{ id: 'a' }]);
	assert.equal(ctx.calls.length, 1);
});

test('paging stops on an empty page even if last_page is higher', async () => {
	const ctx = pagedContext([
		{ data: [{ id: 'a' }], meta: { page: 1, last_page: 5 } },
		{ data: [], meta: { page: 2, last_page: 5 } },
	]);

	const items = await memberAreaApiRequestAllItems.call(ctx, 'GET', '/groups');

	assert.deepEqual(items, [{ id: 'a' }]);
	assert.equal(ctx.calls.length, 2);
});

test('dropdown options take the first non-empty label and fall back to the id', () => {
	const options = toOptions(
		[
			{ id: '1', name: 'Tag one' },
			{ id: '2', name: '', title: 'Titled' },
			{ id: '3', display_name: null, type: 'email' },
			{ id: '4' },
			{ name: 'without id' },
		],
		['name', 'title', 'display_name', 'type'],
	);

	assert.deepEqual(options, [
		{ name: 'Tag one', value: '1' },
		{ name: 'Titled', value: '2' },
		{ name: 'email', value: '3' },
		{ name: '4', value: '4' },
	]);
});
