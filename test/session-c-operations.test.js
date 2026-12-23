const test = require('node:test');
const assert = require('node:assert/strict');

const { MemberArea } = require('../dist/nodes/MemberArea/MemberArea.node.js');

const MEMBER = 'dece542c-080a-49d3-b7a2-676ea27a450e';
const BASE = 'https://api.example.test/v1';

function recorder(responder = () => ({ data: { ok: true } })) {
	const calls = [];
	const helpers = {
		returnJsonArray: (items) => items.map((json) => ({ json })),
		constructExecutionMetaData: (items) => items,
		httpRequestWithAuthentication: async (_type, options) => {
			calls.push(options);
			return responder(options);
		},
	};
	return { calls, helpers };
}

async function execute(parameters, responder) {
	const { calls, helpers } = recorder(responder);
	const ctx = {
		getInputData: () => [{ json: {} }],
		getNodeParameter: (name, _index, fallback) =>
			name in parameters ? parameters[name] : name === 'authentication' ? 'apiKey' : fallback,
		getCredentials: async () => ({ apiKey: 'mak_test', baseUrl: BASE }),
		getNode: () => ({ name: 'MemberArea' }),
		continueOnFail: () => false,
		helpers,
	};
	const [items] = await new MemberArea().execute.call(ctx);
	return { items, calls };
}

async function loadOptions(method, current = {}, responder) {
	const { calls, helpers } = recorder(responder);
	const ctx = {
		getNodeParameter: (name, fallback) => (name === 'authentication' ? 'apiKey' : fallback),
		getCurrentNodeParameter: (name) => current[name],
		getCredentials: async () => ({ apiKey: 'mak_test', baseUrl: BASE }),
		getNode: () => ({ name: 'MemberArea' }),
		helpers,
	};
	const options = await new MemberArea().methods.loadOptions[method].call(ctx);
	return { options, calls };
}

test('every dropdown field points at a load options method that exists', () => {
	const node = new MemberArea();
	const methods = Object.keys(node.methods.loadOptions);
	const fields = [];
	const walk = (properties) => {
		for (const property of properties) {
			if (property.typeOptions && property.typeOptions.loadOptionsMethod) fields.push(property);
			if (Array.isArray(property.options)) walk(property.options.filter((o) => o && o.displayName));
		}
	};
	walk(node.description.properties);

	assert.ok(fields.length >= 12, `only ${fields.length} dropdown fields`);
	for (const field of fields) {
		assert.ok(methods.includes(field.typeOptions.loadOptionsMethod), field.name);
		assert.match(field.displayName, /Name or ID$/, field.displayName);
	}
});

test('dropdowns list every page sorted by name with the uuid as value', async () => {
	const { options, calls } = await loadOptions('getTags', {}, (o) =>
		o.qs.page === 1
			? { data: [{ id: 't-2', name: 'Zeta' }], meta: { page: 1, last_page: 2 } }
			: { data: [{ id: 't-1', name: 'alpha' }], meta: { page: 2, last_page: 2 } },
	);

	assert.deepEqual(options, [
		{ name: 'alpha', value: 't-1' },
		{ name: 'Zeta', value: 't-2' },
	]);
	assert.equal(calls[0].url, `${BASE}/tags`);
});

test('inbox channels are labelled by display name, then by type', async () => {
	const { options } = await loadOptions('getInboxChannels', {}, () => ({
		data: [
			{ id: 'c-1', display_name: 'Support', type: 'email' },
			{ id: 'c-2', display_name: null, type: 'whatsapp' },
		],
	}));

	assert.deepEqual(options, [
		{ name: 'Support', value: 'c-1' },
		{ name: 'whatsapp', value: 'c-2' },
	]);
});

test('lessons load for the chosen course and stay empty without one', async () => {
	const empty = await loadOptions('getLessons', {});
	assert.deepEqual(empty.options, []);
	assert.equal(empty.calls.length, 0);

	const { options, calls } = await loadOptions('getLessons', { id: 'course 1' }, () => ({
		data: [{ id: 'l-1', name: 'Welcome' }],
	}));
	assert.equal(calls[0].url, `${BASE}/courses/course%201/lessons`);
	assert.deepEqual(options, [{ name: 'Welcome', value: 'l-1' }]);
});

test('set role posts the chosen role to the member', async () => {
	const { calls } = await execute({ resource: 'member', operation: 'setRole', id: MEMBER, roleId: 'r-1' });
	assert.equal(calls[0].method, 'POST');
	assert.equal(calls[0].url, `${BASE}/members/${MEMBER}/role`);
	assert.deepEqual(calls[0].body, { role: 'r-1' });
});

test('badges are awarded and revoked on the member path', async () => {
	for (const [operation, method] of [
		['award', 'POST'],
		['revoke', 'DELETE'],
	]) {
		const { calls } = await execute({ resource: 'communityBadge', operation, id: 'b-1', memberId: MEMBER });
		assert.equal(calls[0].method, method);
		assert.equal(calls[0].url, `${BASE}/community/badges/b-1/members/${MEMBER}`);
	}
});

test('creating an affiliate sends either the member id or the email, never both', async () => {
	const byMember = await execute({
		resource: 'affiliate',
		operation: 'create',
		identifyBy: 'memberId',
		createMemberId: ` ${MEMBER} `,
		email: 'ignored@example.test',
		additionalFields: { code: 'partner_1', first_name: '', send_welcome_mail: false },
	});
	assert.deepEqual(byMember.calls[0].body, {
		member_id: MEMBER,
		code: 'partner_1',
		send_welcome_mail: false,
	});

	const byEmail = await execute({
		resource: 'affiliate',
		operation: 'create',
		identifyBy: 'email',
		email: ' new@example.test ',
		additionalFields: { first_name: 'Ada' },
	});
	assert.deepEqual(byEmail.calls[0].body, { email: 'new@example.test', first_name: 'Ada' });
});

test('affiliate lookups and claims hit the documented endpoints', async () => {
	const cases = [
		[{ operation: 'getByCode', code: ' a/b ' }, 'GET', '/affiliates/by-code/a%2Fb'],
		[{ operation: 'getByMember', memberId: MEMBER }, 'GET', `/members/${MEMBER}/affiliate`],
		[{ operation: 'getClaim', memberId: MEMBER }, 'GET', `/members/${MEMBER}/affiliate-claim`],
		[{ operation: 'removeClaim', memberId: MEMBER }, 'DELETE', `/members/${MEMBER}/affiliate-claim`],
		[{ operation: 'getRewardBalance', memberId: MEMBER }, 'GET', `/members/${MEMBER}/reward-balance`],
	];
	for (const [parameters, method, path] of cases) {
		const { calls } = await execute({ resource: 'affiliate', ...parameters });
		assert.equal(calls[0].method, method, parameters.operation);
		assert.equal(calls[0].url, `${BASE}${path}`, parameters.operation);
	}

	const claim = await execute({ resource: 'affiliate', operation: 'setClaim', memberId: MEMBER, code: ' PARTNER ' });
	assert.equal(claim.calls[0].method, 'PUT');
	assert.deepEqual(claim.calls[0].body, { affiliate_code: 'PARTNER' });
});

test('redeeming a reward sends amount, currency and the idempotency key', async () => {
	const { calls } = await execute({
		resource: 'affiliate',
		operation: 'redeemReward',
		memberId: MEMBER,
		amount: 500,
		currency: 'CHF',
		idempotencyKey: 'exec-42-0',
	});
	assert.equal(calls[0].url, `${BASE}/members/${MEMBER}/reward-redemptions`);
	assert.deepEqual(calls[0].body, { amount: 500, currency: 'CHF', idempotency_key: 'exec-42-0' });
});

test('the default idempotency key of a reward redemption meets the 8 character minimum on a fresh instance', () => {
	const field = new MemberArea().description.properties.find(
		(property) =>
			property.name === 'idempotencyKey' &&
			property.displayOptions?.show?.operation?.includes('redeemReward'),
	);
	const key = redemptionKeyDefault({ 'execution.id': '1', nodeId: 'n', runIndex: 0, itemIndex: 0 });
	assert.ok(key.length >= 8, `default key "${key}" is shorter than 8 characters`);
	assert.ok(key.length <= 100);
	assert.match(field.description, /retr/i);
});

test('the active filter of many affiliates is sent as true or false', async () => {
	for (const [isActive, expected] of [
		[true, 'true'],
		[false, 'false'],
	]) {
		const { calls } = await execute(
			{ resource: 'affiliate', operation: 'getAll', limit: 5, filters: { isActive } },
			() => ({ data: [] }),
		);
		assert.equal(calls[0].qs.is_active, expected);
	}
});

test('inbox filters only send what was set and turn unread into 1 or 0', async () => {
	const conversations = await execute(
		{
			resource: 'inboxConversation',
			operation: 'getAll',
			limit: 10,
			filters: { status: 'open', unread: false, channel: '' },
		},
		() => ({ data: [{ id: 'c-1' }] }),
	);
	assert.equal(conversations.calls[0].url, `${BASE}/inbox/conversations`);
	assert.deepEqual(conversations.calls[0].qs, { status: 'open', unread: 0, per_page: 10, page: 1 });
	assert.deepEqual(conversations.items, [{ json: { id: 'c-1' } }]);

	const tickets = await execute(
		{ resource: 'inboxTicket', operation: 'getAll', limit: 2, filters: { priority: 'high', assignee: 'u-1' } },
		() => ({ data: [] }),
	);
	assert.deepEqual(tickets.calls[0].qs, { priority: 'high', assignee: 'u-1', per_page: 2, page: 1 });

	const one = await execute({ resource: 'inboxTicket', operation: 'get', id: 't-9' });
	assert.equal(one.calls[0].url, `${BASE}/inbox/tickets/t-9`);
});

function redemptionKeyDefault(values) {
	const field = new MemberArea().description.properties.find(
		(property) =>
			property.name === 'idempotencyKey' &&
			property.displayOptions?.show?.operation?.includes('redeemReward'),
	);
	return field.default
		.replace(/^=/, '')
		.replace(/\{\{\s*\$(execution\.id|nodeId|runIndex|itemIndex)\s*\}\}/g, (_match, name) => String(values[name]));
}

test('the default idempotency key differs per execution, node, loop run and item', () => {
	const base = {
		'execution.id': '42',
		nodeId: '0f1c2b6e-5d2a-4a55-9d0c-3f9a3f1f7c11',
		runIndex: 0,
		itemIndex: 0,
	};
	const variants = [
		base,
		{ ...base, 'execution.id': '43' },
		{ ...base, nodeId: '7a1c2b6e-5d2a-4a55-9d0c-3f9a3f1f7c22' },
		{ ...base, runIndex: 1 },
		{ ...base, itemIndex: 1 },
	].map(redemptionKeyDefault);
	assert.equal(new Set(variants).size, variants.length);
	const longest = redemptionKeyDefault({ ...base, 'execution.id': '9999999999', runIndex: 99999, itemIndex: 99999 });
	assert.ok(longest.length <= 100, longest);
	assert.doesNotMatch(longest, /\{\{/);
});

test('a missing idempotency key stops the redemption before any request', async () => {
	for (const idempotencyKey of [undefined, null, '', '   ']) {
		let requests = 0;
		await assert.rejects(
			execute(
				{ resource: 'affiliate', operation: 'redeemReward', memberId: MEMBER, amount: 500, currency: 'EUR', idempotencyKey },
				() => {
					requests += 1;
					return { data: {} };
				},
			),
			/Idempotency Key/,
		);
		assert.equal(requests, 0);
	}
});

test('an empty ID stops the request instead of returning the whole list', async () => {
	const cases = [
		{ resource: 'affiliate', operation: 'get', id: '' },
		{ resource: 'affiliate', operation: 'getPayouts', id: undefined },
		{ resource: 'inboxConversation', operation: 'get', id: ' ' },
		{ resource: 'inboxTicket', operation: 'get', id: null },
		{ resource: 'member', operation: 'get', id: '' },
		{ resource: 'course', operation: 'get', id: '' },
		{ resource: 'contact', operation: 'get', id: '' },
		{ resource: 'dataset', operation: 'getRow', datasetId: 'd-1', rowId: '' },
		{ resource: 'order', operation: 'get', id: '' },
		{ resource: 'affiliate', operation: 'getClaim', memberId: '' },
	];
	for (const parameters of cases) {
		let requests = 0;
		await assert.rejects(
			execute(parameters, () => {
				requests += 1;
				return { data: [] };
			}),
			/is empty/,
			JSON.stringify(parameters),
		);
		assert.equal(requests, 0);
	}
});

test('numeric affiliate codes and IDs from upstream nodes are accepted', async () => {
	const byCode = await execute({ resource: 'affiliate', operation: 'getByCode', code: 12345 });
	assert.equal(byCode.calls[0].url, `${BASE}/affiliates/by-code/12345`);
	const claim = await execute({ resource: 'affiliate', operation: 'setClaim', memberId: MEMBER, code: 12345 });
	assert.deepEqual(claim.calls[0].body, { affiliate_code: '12345' });
	await assert.rejects(execute({ resource: 'affiliate', operation: 'getByCode', code: '' }), /is empty/);
	const encoded = await execute({ resource: 'member', operation: 'get', id: ' a/../b ' });
	assert.equal(encoded.calls[0].url, `${BASE}/members/a%2F..%2Fb`);
});
