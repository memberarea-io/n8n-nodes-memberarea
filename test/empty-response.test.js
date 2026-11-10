const test = require('node:test');
const assert = require('node:assert/strict');

const { MemberArea } = require('../dist/nodes/MemberArea/MemberArea.node.js');

function context(parameters, response) {
	return {
		getInputData: () => [{ json: {} }],
		getNodeParameter: (name, _index, fallback) => (name in parameters ? parameters[name] : fallback),
		getCredentials: async () => ({ apiKey: 'mak_test', baseUrl: 'https://api.example.test/v1' }),
		getNode: () => ({ name: 'MemberArea' }),
		continueOnFail: () => false,
		helpers: {
			returnJsonArray: (items) => items.map((json) => ({ json })),
			constructExecutionMetaData: (items) => items,
			httpRequestWithAuthentication: async () => response,
		},
	};
}

for (const [resource, operation] of [
	['contact', 'delete'],
	['course', 'unenroll'],
	['event', 'unregister'],
]) {
	test(`${resource} ${operation} turns an empty 204 body into a success item`, async () => {
		const parameters = {
			authentication: 'apiKey',
			resource,
			operation,
			id: '6b77e414-ffd2-4bb3-b3c3-feeaec80ef61',
			memberId: 'dece542c-080a-49d3-b7a2-676ea27a450e',
		};
		const [items] = await new MemberArea().execute.call(context(parameters, ''));
		assert.deepEqual(items, [{ json: { success: true } }]);
	});
}
