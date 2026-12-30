import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSimulatedReply,
  createTicketId,
  createWelcomeMessage,
  detectChatIntent,
  validateChatInquiry,
} from './chatSimulation';

test('detectChatIntent maps common visitor inquiries accurately', () => {
  assert.equal(detectChatIntent('What is the price of a website?'), 'pricing');
  assert.equal(detectChatIntent('What are your website prices?'), 'pricing');
  assert.equal(detectChatIntent('আপনার প্যাকেজ ও দাম কত?'), 'pricing');
  assert.equal(detectChatIntent('Need a WooCommerce store with bKash'), 'ecommerce');
  assert.equal(detectChatIntent('My WordPress site is slow, boost PageSpeed'), 'speed');
  assert.equal(detectChatIntent('Can you build a React and Next.js web app?'), 'custom_code');
  assert.equal(detectChatIntent('How many days for delivery?'), 'timeline');
  assert.equal(detectChatIntent('Do you offer unlimited revisions and support?'), 'revisions');
  assert.equal(detectChatIntent('Show me your portfolio examples'), 'portfolio');
  assert.equal(detectChatIntent('What is your WhatsApp number?'), 'contact');
  assert.equal(detectChatIntent('I want to leave a project inquiry'), 'inquiry');
  assert.equal(detectChatIntent('hello'), 'greeting');
  assert.equal(detectChatIntent('xyzrandomquery123'), 'fallback');
});

test('createWelcomeMessage supports English and Bangla', () => {
  const en = createWelcomeMessage('en');
  const bn = createWelcomeMessage('bn');
  assert.equal(en.sender, 'bot');
  assert.match(en.text, /Rakib/i);
  assert.ok(en.actions && en.actions.length >= 2);
  assert.equal(bn.sender, 'bot');
  assert.match(bn.text, /রাকিব/);
});

test('buildSimulatedReply returns pricing details for plural prices and opens inquiry prompt for inquiry & fallback', () => {
  const pricing = buildSimulatedReply('What are your website prices?', 'en');
  assert.match(pricing.text, /\$80/);
  assert.match(pricing.text, /\$120/);

  const inq = buildSimulatedReply('I want to hire you for a quote', 'en');
  assert.equal(inq.showInquiryPrompt, true);

  const fallback = buildSimulatedReply('completely unrelated zebra phrase', 'en');
  assert.equal(fallback.showInquiryPrompt, true);
  assert.ok(fallback.actions && fallback.actions.length > 0);
});

test('createTicketId returns formatted #INQ-XXXX identifier', () => {
  const ticket = createTicketId();
  assert.match(ticket, /^#INQ-\d{4}$/);
});

test('validateChatInquiry rejects invalid inputs and accepts valid details', () => {
  assert.equal(
    validateChatInquiry({ name: 'A', email: 'test@example.com', message: 'Need a business site' }).valid,
    false
  );
  assert.equal(
    validateChatInquiry({ name: 'Alex', email: 'bad-email', message: 'Need a business site' }).valid,
    false
  );
  assert.equal(
    validateChatInquiry({ name: 'Alex', email: 'alex@example.com', message: 'Hi' }).valid,
    false
  );
  assert.equal(
    validateChatInquiry({
      name: 'Alex Morgan',
      email: 'alex@example.com',
      message: 'Need a 5-page WordPress business website',
    }).valid,
    true
  );
});
