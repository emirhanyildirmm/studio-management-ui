// Gerçek sunucuya bağlanmadan servislerin doğru adres, yöntem ve veriyle istek gönderdiğini sınar.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { API_URL, ApiError } from '../src/api.js';
import { getFinanceReport } from '../src/services/report.service.js';
import { toCsv } from '../src/reportExport.js';
import { addDays, weekStart } from '../src/api.js';
import { getDashboardSummary } from '../src/services/dashboard.service.js';
import { createLessonType, createRoom, deleteLessonType, deleteRoom, getLessonTypes, getRooms, updateLessonType, updateRoom } from '../src/services/catalog.service.js';
import { addSessionMember, createSession, deleteSession, getSessionById, getSessionMembers, getSessions, getTodaySessions, getWeekSessions, removeSessionMember, updateSession } from '../src/services/session.service.js';
import { createTrainer, deleteTrainer, getTrainerFee, getTrainers, updateTrainer, updateTrainerFee } from '../src/services/trainer.service.js';
import {
  createMember, deleteMember, deleteMemberDue, getMemberById, getMemberDue, getMemberDues, getMemberLessons, getMemberMonthlyFee, getMembers,
  updateMember, updateMemberDue, updateMemberLessons, updateMemberMonthlyFee,
} from '../src/services/member.service.js';

const sessionValues = { date: '2026-12-17', time: '19:30', lessonTypeId: '2', roomId: '3', trainerId: '4', capacity: '12' };
const sessionBody = { date: '2026-12-17', time: '19.30', lessonTypeId: 2, roomId: 3, trainerId: 4, capacity: 12 };

const cases = [
  ['dashboard summary', () => getDashboardSummary(), '/api/dashboard/getDashboardSummary'],
  ['rooms', () => getRooms(), '/api/rooms/getRooms'],
  ['lesson types', () => getLessonTypes(), '/api/lesson-types/getLessonTypes'],
  ['trainers', () => getTrainers(), '/api/trainers/getTrainers'],
  ['trainer fee', () => getTrainerFee(2), '/api/trainers/getTrainerFee/2'],
  ['trainer fee update', () => updateTrainerFee(2, '400.25'), '/api/trainers/updateTrainerFee/2', 'PUT', { hourlyFee: 400.25 }],
  ['today’s sessions', () => getTodaySessions(), '/api/sessions/getTodaySessions'],
  ['all sessions', () => getSessions({ date: '', roomId: '' }), '/api/sessions/getSessions'],
  ['filtered sessions', () => getSessions({ date: '2026-12-17', roomId: 3 }), '/api/sessions/getSessions?date=2026-12-17&roomId=3'],
  ['session detail', () => getSessionById(3), '/api/sessions/getSessionById/3'],
  ['session creation', () => createSession(sessionValues), '/api/sessions/createSession', 'POST', sessionBody],
  ['session update', () => updateSession(3, sessionValues), '/api/sessions/updateSession/3', 'PUT', sessionBody],
  ['members', () => getMembers(), '/api/members/getMembers'],
  ['member detail', () => getMemberById(1), '/api/members/getMemberById/1'],
  ['member creation', () => createMember('  Ada Yılmaz  '), '/api/members/createMember', 'POST', { name: 'Ada Yılmaz' }],
  ['member update', () => updateMember(1, '  Ada Yılmaz  '), '/api/members/updateMember/1', 'PUT', { name: 'Ada Yılmaz' }],
  ['member lessons', () => getMemberLessons(1), '/api/members/getMemberLessons/1'],
  ['empty member lessons update', () => updateMemberLessons(1, []), '/api/members/updateMemberLessons/1', 'PUT', { lessonTypeIds: [] }],
  ['member monthly fee', () => getMemberMonthlyFee(1), '/api/members/getMemberMonthlyFee/1'],
  ['member monthly fee update', () => updateMemberMonthlyFee(1, '1200.5'), '/api/members/updateMemberMonthlyFee/1', 'PUT', { monthlyFee: 1200.5 }],
  ['member period due', () => getMemberDue(1, '2026-12'), '/api/members/getMemberDue/1/2026-12'],
  ['member deletion', () => deleteMember(7), '/api/members/deleteMember/7', 'DELETE'],
  ['room creation', () => createRoom({ name: ' Salon 4 ' }), '/api/rooms/createRoom', 'POST', { name: 'Salon 4' }],
  ['room update', () => updateRoom(4, { name: 'Salon A' }), '/api/rooms/updateRoom/4', 'PUT', { name: 'Salon A' }],
  ['room deletion', () => deleteRoom(4), '/api/rooms/deleteRoom/4', 'DELETE'],
  ['lesson type creation', () => createLessonType({ name: 'Barre' }), '/api/lesson-types/createLessonType', 'POST', { name: 'Barre' }],
  ['lesson type update', () => updateLessonType(4, { name: 'Barre' }), '/api/lesson-types/updateLessonType/4', 'PUT', { name: 'Barre' }],
  ['lesson type deletion', () => deleteLessonType(4), '/api/lesson-types/deleteLessonType/4', 'DELETE'],
  ['trainer creation', () => createTrainer({ name: 'Ela', hourlyFee: '500' }), '/api/trainers/createTrainer', 'POST', { name: 'Ela', hourlyFee: 500 }],
  ['trainer update', () => updateTrainer(5, { name: 'Ela' }), '/api/trainers/updateTrainer/5', 'PUT', { name: 'Ela' }],
  ['trainer deletion', () => deleteTrainer(5), '/api/trainers/deleteTrainer/5', 'DELETE'],
  ['week sessions', () => getWeekSessions('2026-12-17'), '/api/sessions/getWeekSessions?date=2026-12-17'],
  ['session deletion', () => deleteSession(3), '/api/sessions/deleteSession/3', 'DELETE'],
  ['session members', () => getSessionMembers(3), '/api/sessions/getSessionMembers/3'],
  ['session member creation', () => addSessionMember(3, '8'), '/api/sessions/addSessionMember/3', 'POST', { memberId: 8 }],
  ['session member removal', () => removeSessionMember(3, 8), '/api/sessions/removeSessionMember/3/8', 'DELETE'],
  ['period dues', () => getMemberDues('2026-12'), '/api/members/getMemberDues/2026-12'],
  ['due deletion', () => deleteMemberDue(1, '2026-12'), '/api/members/deleteMemberDue/1/2026-12', 'DELETE'],
  ['finance report', () => getFinanceReport({ range: 'week', date: '2026-12-17' }), '/api/reports/getFinanceReport?range=week&date=2026-12-17'],
  ['unpaid member period due update', () => updateMemberDue(1, '2026-12', { amount: '1200.5', isPaid: false }), '/api/members/updateMemberDue/1/2026-12', 'PUT', { amount: 1200.5, isPaid: false }],
];

for (const [name, call, path, method = 'GET', body] of cases) {
  test(name, async ({ mock }) => {
    const transport = mock.method(globalThis, 'fetch', async () => Response.json({ id: 42 }));
    assert.deepEqual(await call(), { id: 42 });
    assert.equal(transport.mock.callCount(), 1);
    const [url, options] = transport.mock.calls[0].arguments;
    assert.equal(url, API_URL + path);
    assert.equal(options.method, method);
    assert.deepEqual(options.body === undefined ? undefined : JSON.parse(options.body), body);
  });
}

test('read signals are forwarded to the shared transport', async ({ mock }) => {
  let signal;
  mock.method(globalThis, 'fetch', async (_url, options) => {
    signal = options.signal;
    return Response.json([]);
  });
  const controller = new AbortController();
  await getMembers({ signal: controller.signal });
  assert.equal(signal.aborted, false);
  controller.abort();
  assert.equal(signal.aborted, true);
});

test('service errors preserve transport messages and validation details', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () =>
    Response.json({ title: 'Geçersiz istek', errors: { name: ['Ad zorunludur.'] } }, { status: 400 }),
  );
  await assert.rejects(createMember(''), (error) =>
    error instanceof ApiError && error.status === 400 && error.details[0] === 'Ad zorunludur.',
  );
});

test('page and hook files do not own API endpoints or make requests directly', () => {
  for (const directory of ['pages', 'hooks']) {
    const url = new URL(`../src/${directory}/`, import.meta.url);
    for (const name of readdirSync(url)) {
      const source = readFileSync(new URL(name, url), 'utf8');
      assert.doesNotMatch(source, /\/api\/|\brequest\s*\(|\bfetch\s*\(/, name);
    }
  }
});

test('204 yanıtı gövde okunmadan başarılı sayılır', async ({ mock }) => {
  mock.method(globalThis, 'fetch', async () => new Response(null, { status: 204 }));
  assert.equal(await deleteMember(1), null);
});

test('hafta pazartesi başlar', () => {
  assert.equal(weekStart('2026-12-27'), '2026-12-21');
  assert.equal(weekStart('2026-12-21'), '2026-12-21');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('CSV tahsilat ile bekleyeni ayrı satırlara yazar', () => {
  const csv = toCsv({ range: 'week', startDate: '2026-12-21', endDate: '2026-12-27', collectedTotal: 1000, pendingTotal: 1000.5, days: [{ date: '2026-12-21', total: 1000, count: 1 }] });
  assert.match(csv, /Tahsilat \(TL\);1000,00\r\nBekleyen aidat \(TL\);1000,50/);
});
