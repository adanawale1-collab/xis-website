import test from 'node:test';
import assert from 'node:assert/strict';
import { recoveryTokens, safeAuthNext, passwordError, membershipState, registrationError } from '../src/lib/member-journey.ts';

test('auth redirects only allow known local member destinations', () => {
  for (const next of ['https://evil.test','//evil.test','/\\evil.test','/admin','/member?next=https://evil.test',null]) assert.equal(safeAuthNext(next), '/member');
  assert.equal(safeAuthNext('/reset-password'), '/reset-password');
  assert.equal(safeAuthNext('/member/profile'), '/member/profile');
});
test('password reset rejects short and mismatched passwords without trimming secrets', () => {
  assert.ok(passwordError('short','short'));
  assert.ok(passwordError('eight123','different'));
  assert.equal(passwordError(' eight123 ',' eight123 '), null);
});
test('membership status distinguishes rejection and suspension and gates card issuance', () => {
  assert.equal(membershipState('pending').label, 'Sugaya ansixinta');
  assert.equal(membershipState('rejected').label, 'La diiday');
  assert.equal(membershipState('suspended').label, 'La hakiyey');
  for (const state of ['pending','rejected','suspended','unknown']) assert.equal(membershipState(state).canUseCard, false);
  assert.equal(membershipState('verified').canUseCard, true);
});
const valid = {full_name:'XIS Test', date_of_birth:'2000-01-01',email:'test@example.com',phone:'+252612345678',password:'testpass123',country:'Somalia',city:'Muqdisho',consent:'on'};
test('registration validates real calendar dates and exact fifteen-year boundary', () => {
  const now = new Date('2026-12-17T12:00:00Z');
  assert.equal(registrationError({...valid,date_of_birth:'2011-12-17'},now), null);
  for(const date of ['2011-12-18','2000-02-30','not-a-date','2027-01-01']) assert.ok(registrationError({...valid,date_of_birth:date},now));
});
test('registration rejects malformed input without throwing or accepting missing consent', () => {
  for(const body of [null,[],{}, {...valid,email:'invalid'}, {...valid,password:'short'}, {...valid,consent:''},{...valid,full_name:' '.repeat(5)}]) assert.ok(registrationError(body));
  assert.equal(registrationError(valid), null);
});
test('leap-day age cutoff never admits a March birthday a day early',()=>{
 assert.ok(registrationError({...valid,date_of_birth:'2013-03-01'},new Date('2028-02-29T12:00:00Z')));
 assert.equal(registrationError({...valid,date_of_birth:'2013-02-28'},new Date('2028-02-29T12:00:00Z')),null);
});
test('recovery links yield tokens only for a complete recovery fragment', () => {
  assert.deepEqual(recoveryTokens('#access_token=a.b.c&expires_in=3600&refresh_token=r1&token_type=bearer&type=recovery'), {access_token:'a.b.c',refresh_token:'r1'});
  for (const hash of ['','#','#error=access_denied&error_code=otp_expired','#access_token=a&type=recovery','#access_token=a&refresh_token=r&type=signup']) assert.equal(recoveryTokens(hash), null);
});
