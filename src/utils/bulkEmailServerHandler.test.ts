import test from 'node:test';
import assert from 'node:assert/strict';
import { processBulkEmailSendRequest } from './bulkEmailServerHandler.ts';

test('processBulkEmailSendRequest rejects unauthenticated requests with 401', async () => {
  const res = await processBulkEmailSendRequest({
    authHeader: undefined,
    body: {
      subject: 'Hello',
      body: 'Valid message body here.',
      replyTo: 'owner@example.com',
      recipients: [{ email: 'client@example.com', name: 'Alex' }],
    },
  });
  assert.equal(res.statusCode, 401);
  assert.equal(res.payload.ok, false);
});

test('processBulkEmailSendRequest returns safe BCC fallback when no provider is configured', async () => {
  const res = await processBulkEmailSendRequest({
    authHeader: 'Bearer valid_mock_token',
    body: {
      subject: 'Quick update for {{first_name}}',
      body: 'Hi {{first_name}}, your website proposal is ready to review.',
      senderName: 'Rakib Hossain',
      replyTo: 'raqkibrony@gmail.com',
      recipients: [
        { email: 'alice@example.com', name: 'Alice Smith', service: 'Landing Page' },
        { email: 'bob@example.com', name: 'Bob Lee', service: 'WooCommerce Store' },
      ],
    },
    deps: {
      verifyAdmin: async () => ({ ok: true, uid: 'test_unconfigured_uid' }),
      getProvider: () => 'unconfigured',
    },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.payload.configured, false);
  assert.equal(res.payload.totalCount, 2);
  assert.ok(String(res.payload.gmailBccUrl).includes('bcc=alice%40example.com%2Cbob%40example.com'));
});

test('processBulkEmailSendRequest sends personalized individual emails and tracks partial failures', async () => {
  const sentCalls: Array<{ to: string[]; subject: string; text: string }> = [];

  const res = await processBulkEmailSendRequest({
    authHeader: 'Bearer valid_mock_token',
    body: {
      subject: 'Hi {{first_name}}, re: {{service}}',
      body: 'Hello {{name}}, thanks for asking about {{service}}.',
      senderName: 'Rakib Hossain',
      replyTo: 'raqkibrony@gmail.com',
      recipients: [
        { email: 'alice@example.com', name: 'Alice Smith', service: 'Business Site' },
        { email: 'fail@example.com', name: 'Fail User', service: 'SEO Boost' },
      ],
    },
    deps: {
      verifyAdmin: async () => ({ ok: true, uid: 'test_sender_uid' }),
      getProvider: () => 'smtp',
      delayMs: 0,
      sendEmail: async (params) => {
        sentCalls.push({ to: params.to, subject: params.subject, text: params.text });
        if (params.to[0] === 'fail@example.com') {
          throw new Error('550 Mailbox unavailable');
        }
        return { provider: 'smtp' };
      },
    },
  });

  assert.equal(res.statusCode, 200);
  assert.equal(res.payload.configured, true);
  assert.equal(res.payload.sentCount, 1);
  assert.equal(res.payload.failedCount, 1);
  assert.equal(sentCalls.length, 2);
  assert.deepEqual(sentCalls[0].to, ['alice@example.com']);
  assert.equal(sentCalls[0].subject, 'Hi Alice, re: Business Site');
  assert.equal(sentCalls[0].text, 'Hello Alice Smith, thanks for asking about Business Site.');
});
