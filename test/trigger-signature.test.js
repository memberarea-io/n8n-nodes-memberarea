const test = require('node:test');
const assert = require('node:assert/strict');
const { createHmac } = require('node:crypto');

const { MemberAreaTrigger } = require('../dist/nodes/MemberArea/MemberAreaTrigger.node.js');

const SECRET = 'whsec_test_secret';
const BODY = '{"event":"member.signup","data":{"member":{"id":"m-1","email":"a@b.test"}}}';

function webhookContext({ signature, secret = SECRET, verify = true, rawBody = Buffer.from(BODY) }) {
	return {
		getBodyData: () => JSON.parse(BODY),
		getNodeParameter: (name, fallback) => (name === 'verifySignature' ? verify : fallback),
		getWorkflowStaticData: () => (secret ? { secret } : {}),
		getRequestObject: () => ({ rawBody }),
		getHeaderData: () => (signature === undefined ? {} : { 'x-maio-signature': signature }),
		helpers: { returnJsonArray: (data) => [{ json: data }] },
	};
}

const sign = (body, secret = SECRET) => createHmac('sha256', secret).update(body).digest('hex');
const receive = (ctx) => new MemberAreaTrigger().webhook.call(ctx);

test('a delivery signed like the server signs it starts the workflow', async () => {
	const response = await receive(webhookContext({ signature: sign(BODY) }));
	assert.equal(response.workflowData[0][0].json.event, 'member.signup');
});

test('a delivery with a wrong, missing or malformed signature is dropped', async () => {
	for (const signature of [sign(BODY, 'other'), undefined, '', 'zz', sign(BODY).toUpperCase() + 'x']) {
		assert.deepEqual(await receive(webhookContext({ signature })), {}, String(signature));
	}
});

test('a delivery whose raw body was changed after signing is dropped', async () => {
	const tampered = Buffer.from(BODY.replace('a@b.test', 'evil@b.test'));
	assert.deepEqual(await receive(webhookContext({ signature: sign(BODY), rawBody: tampered })), {});
});

test('without a stored secret nothing is accepted while verification is on', async () => {
	assert.deepEqual(await receive(webhookContext({ signature: sign(BODY), secret: null })), {});
});

test('with verification switched off the delivery passes without a signature', async () => {
	const response = await receive(webhookContext({ signature: undefined, verify: false }));
	assert.equal(response.workflowData[0][0].json.data.member.id, 'm-1');
});
