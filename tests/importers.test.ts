import { describe, expect, it } from 'vitest';
import { detectFormat, importConversation, toCadenceFormat, toEvents } from '@/lib/behavior-engine/importers';
import { fixMojibake } from '@/lib/behavior-engine/importers/formats';

const SAMPLES: Record<string, { text: string; file?: string; senders: string[]; firstText: string }> = {
  whatsapp: {
    text: '[11/14/26, 9:42:10 AM] Sam: hey there\n[11/14/26, 9:43:00 AM] Alex: hi!\n[11/14/26, 9:44:00 AM] Kim: morning',
    senders: ['Sam', 'Alex', 'Kim'],
    firstText: 'hey there',
  },
  telegram: {
    text: JSON.stringify({
      name: 'Sam',
      type: 'personal_chat',
      messages: [
        { id: 1, type: 'service', date: '2024-01-05T21:00:00', actor: 'Sam', action: 'phone_call' },
        { id: 2, type: 'message', date: '2024-01-05T21:15:02', date_unixtime: '1704489302', from: 'Sam', text: 'hello' },
        { id: 3, type: 'message', date: '2024-01-05T21:16:00', from: 'Alex', text: ['see ', { type: 'bold', text: 'you' }] },
      ],
    }),
    senders: ['Sam', 'Alex'],
    firstText: 'hello',
  },
  'discord-json': {
    text: JSON.stringify({
      guild: { name: 'Direct Messages' },
      channel: { name: 'sam' },
      messages: [
        { id: '1', timestamp: '2024-01-05T21:15:02.123+00:00', content: 'yo', author: { name: 'sam', nickname: 'Sam' } },
        { id: '2', timestamp: '2024-01-05T21:16:02.123+00:00', content: 'hey', author: { name: 'alex', nickname: 'Alex' } },
      ],
    }),
    senders: ['Sam', 'Alex'],
    firstText: 'yo',
  },
  'discord-csv': {
    text: 'AuthorID,Author,Date,Content,Attachments,Reactions\n1,Sam,2024-01-05T21:15:02+00:00,"hi, there",,\n2,Alex,2024-01-05T21:16:02+00:00,yo,,',
    senders: ['Sam', 'Alex'],
    firstText: 'hi, there',
  },
  slack: {
    text: JSON.stringify([
      { type: 'message', subtype: 'channel_join', user: 'U1', text: '<@U1> has joined', ts: '1704489200.000100' },
      { type: 'message', user: 'U1', text: 'standup in 5', ts: '1704489302.000200', user_profile: { real_name: 'Sam Lee' } },
      { type: 'message', user: 'U2', text: 'ok', ts: '1704489362.000300', user_profile: { real_name: 'Alex' } },
    ]),
    senders: ['Sam Lee', 'Alex'],
    firstText: 'standup in 5',
  },
  meta: {
    text: JSON.stringify({
      participants: [{ name: 'Sam' }, { name: 'Alex' }],
      messages: [
        { sender_name: 'Alex', timestamp_ms: 1704489362000, content: 'CafÃ© later?' },
        { sender_name: 'Sam', timestamp_ms: 1704489302000, content: 'hi' },
      ],
      title: 'Sam',
    }),
    senders: ['Sam', 'Alex'],
    firstText: 'hi',
  },
  'google-chat': {
    text: JSON.stringify({
      messages: [
        { creator: { name: 'Sam', email: 's@x.y' }, created_date: 'Friday, January 5, 2024 at 9:15:02 PM UTC', text: 'ping' },
        { creator: { name: 'Alex' }, created_date: 'Friday, January 5, 2024 at 9:16:02 PM UTC', text: 'pong' },
      ],
    }),
    senders: ['Sam', 'Alex'],
    firstText: 'ping',
  },
  'android-sms': {
    text: '<?xml version="1.0"?><smses count="2"><sms protocol="0" address="+15550100" date="1704489362000" type="2" body="on my way &amp; soon" contact_name="Sam" /><sms protocol="0" address="+15550100" date="1704489302000" type="1" body="where are you?" contact_name="Sam" /></smses>',
    senders: ['Sam', 'Me'],
    firstText: 'where are you?',
  },
  line: {
    text: '[LINE] Chat history with Sam\nSaved on: 2024/01/06 10:00\n\n2024/01/05(Fri)\n21:15\tSam\tこんにちは\n21:16\tAlex\thello\nsecond line',
    senders: ['Sam', 'Alex'],
    firstText: 'こんにちは',
  },
  imessage: {
    text: 'Jan 05, 2024  9:15:02 PM\nSam\nhey are you up?\n\nJan 05, 2024  9:16:10 PM (Read by them after 1 minute)\nMe\nyes!\n',
    senders: ['Sam', 'Me'],
    firstText: 'hey are you up?',
  },
  'timestamped-text': {
    text: '[2024-01-05 21:15] Sam: are we still on?\n[2024-01-05 21:17] Alex: yes\n[2024-01-05 21:18] Sam: great',
    senders: ['Sam', 'Alex'],
    firstText: 'are we still on?',
  },
  csv: {
    text: 'timestamp,sender,message\n2024-01-05T21:15:00,Sam,hello\n2024-01-05T21:16:00,Alex,"hi, you"',
    senders: ['Sam', 'Alex'],
    firstText: 'hello',
  },
  'plain-text': {
    text: 'Sam: hello there\nAlex: hi\nSam: how are you',
    senders: ['Sam', 'Alex'],
    firstText: 'hello there',
  },
  cadence: {
    text: JSON.stringify({
      format: 'cadence.conversation',
      version: 1,
      participants: [{ id: 'a', name: 'Alex', isSelf: true }, { id: 's', name: 'Sam' }],
      messages: [
        { from: 's', timestamp: '2024-01-05T21:15:00Z', text: 'hello' },
        { from: 'a', timestamp: '2024-01-05T21:16:00Z', text: 'hi', strategy: 'mirror_pace' },
      ],
    }),
    senders: ['Sam', 'Alex'],
    firstText: 'hello',
  },
  json: {
    text: JSON.stringify([{ sender: 'Sam', text: 'yo', timestamp: '2024-01-05T21:15:00Z' }, { sender: 'Alex', text: 'hey' }]),
    senders: ['Sam', 'Alex'],
    firstText: 'yo',
  },
};

describe('universal import', () => {
  for (const [id, s] of Object.entries(SAMPLES)) {
    it(`detects and parses ${id}`, () => {
      expect(detectFormat(s.text, s.file)?.importer.id).toBe(id);
      const conv = importConversation(s.text);
      expect(conv.formatId).toBe(id);
      expect(new Set(conv.participants)).toEqual(new Set(s.senders));
      expect(conv.messages[0].text).toBe(s.firstText);
      for (const m of conv.messages) if (m.timestamp) expect(Number.isFinite(new Date(m.timestamp).getTime())).toBe(true);
    });
  }

  it('repairs Meta mojibake and orders oldest first', () => {
    expect(fixMojibake('CafÃ©')).toBe('Café');
    const conv = importConversation(SAMPLES.meta.text);
    expect(conv.messages.map((m) => m.text)).toEqual(['hi', 'Café later?']);
  });

  it('uses the export owner hint and keeps every participant for groups', () => {
    const conv = importConversation(SAMPLES['android-sms'].text);
    const { events } = toEvents(conv, { context: 'casual' });
    expect(events.map((e) => e.sender)).toEqual(['other', 'self']);
    const group = toEvents(importConversation(SAMPLES.whatsapp.text), { selfName: 'Alex', context: 'casual' });
    expect(group.events.filter((e) => e.sender === 'other').map((e) => e.senderName)).toEqual(['Sam', 'Kim']);
    const focused = toEvents(importConversation(SAMPLES.whatsapp.text), { selfName: 'Alex', focus: 'Kim', context: 'casual' });
    expect(focused.events.map((e) => e.senderName)).toEqual(['Alex', 'Kim']);
  });

  it('fills missing timestamps in order and warns', () => {
    const { events, warnings } = toEvents(importConversation(SAMPLES['plain-text'].text), { selfName: 'Alex', context: 'casual' });
    const t = events.map((e) => new Date(e.timestamp).getTime());
    expect(t[1] - t[0]).toBe(60_000);
    expect(warnings.join(' ')).toMatch(/timestamp/);
  });

  it('round-trips through the Cadence Conversation Format', () => {
    const { events } = toEvents(importConversation(SAMPLES.cadence.text), { context: 'casual' });
    expect(events[1].strategy).toBe('mirror_pace');
    const again = toEvents(importConversation(toCadenceFormat(events, 'x')), { context: 'casual' }).events;
    expect(again.map((e) => [e.sender, e.senderName, e.text, e.timestamp])).toEqual(events.map((e) => [e.sender, e.senderName, e.text, e.timestamp]));
  });

  it('explains unknown formats', () => {
    expect(() => importConversation('just some prose without structure')).toThrow(/Cadence Conversation Format/);
  });
});

describe('WhatsApp Android export with an unnamed sender and system lines', () => {
  // Fictional, modelled on a real Android export: your own side has an empty name, system notices have
  // no "Name:" part, and one long message spans many lines.
  const lines = [
    '12/09/2026, 00:15 - Messages and calls are end-to-end encrypted. Only people in this chat can read, listen to, or share them. *Learn more*',
    '12/09/2026, 00:15 - The message timer was updated. New messages will disappear from this chat 90 days after they\'re sent, except when kept. Change timer',
    '12/09/2026, 00:15 - Sam Doe: hi good evening',
    '12/09/2026, 00:16 - Sam Doe: <Media omitted>',
    '12/09/2026, 06:13 - : Good evening',
    '12/09/2026, 06:14 - : Here is the plan:',
    ...Array.from({ length: 120 }, (_, i) => `step ${i + 1} of the plan`),
    '12/09/2026, 06:20 - Sam Doe pinned a message.',
    '12/09/2026, 06:21 - Sam Doe: Sorry, I will do it tomorrow <This message was edited>',
    '12/09/2026, 06:22 - Sam Doe: <Video note omitted>',
    '12/09/2026, 06:23 - : Okay, thanks.',
  ];
  const text = lines.join('\n');

  it('is detected as WhatsApp even though one message is very long', () => {
    expect(detectFormat(text)?.importer.id).toBe('whatsapp');
  });

  it('treats unnamed messages as yours and drops system lines and placeholders', () => {
    const conv = importConversation(text);
    expect(conv.participants).toEqual(expect.arrayContaining(['You', 'Sam Doe']));
    expect(conv.selfHint).toBe('You');
    expect(conv.messages.map((m) => [m.sender, m.text.split('\n')[0]])).toEqual([
      ['Sam Doe', 'hi good evening'],
      ['You', 'Good evening'],
      ['You', 'Here is the plan:'],
      ['Sam Doe', 'Sorry, I will do it tomorrow'],
      ['You', 'Okay, thanks.'],
    ]);
    expect(conv.messages[2].text.split('\n')).toHaveLength(121);
    const { events } = toEvents(conv, { context: 'work' });
    expect(events.filter((e) => e.sender === 'self')).toHaveLength(3);
  });
});
