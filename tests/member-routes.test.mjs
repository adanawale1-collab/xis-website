import test from 'node:test';
import assert from 'node:assert/strict';

const base = 'http://localhost:3124';
test('login and email help pages expose the complete recovery navigation',async()=>{
 const login=await (await fetch(base+'/login')).text();
 assert.ok(login.includes('href="/forgot-password"'));
 assert.ok(login.includes('href="/resend-confirmation"'));
 for(const path of ['/forgot-password','/resend-confirmation','/reset-password']){
  const response=await fetch(base+path);assert.equal(response.status,200);
  assert.ok((await response.text()).includes('noindex'));
 }
});
test('missing, expired and unsupported email tokens return a local recovery error',async()=>{
 for(const path of ['/auth/callback?next=https://evil.test','/auth/confirm?type=admin&token_hash=invalid','/auth/confirm?type=recovery']){
  const response=await fetch(base+path,{redirect:'manual'});
  assert.equal(response.status,303);
  assert.equal(response.headers.get('location'),base+'/login?auth_error=expired');
 }
 const html=await(await fetch(base+'/login?auth_error=expired')).text();
 assert.ok(html.includes('Link-ga email-ku wuu dhacay'));
});
test('registration API rejects malformed JSON, null and impossible dates before signup',async()=>{
 for(const body of ['not json','null',JSON.stringify({full_name:'TEST',date_of_birth:'2000-02-30',email:'test@example.com',phone:'+252000000000',password:'testpass123',country:'Somalia',city:'Muqdisho',consent:'on'})]){
  const response=await fetch(base+'/api/register',{method:'POST',headers:{'Content-Type':'application/json','x-forwarded-for':'192.0.2.123'},body});
  assert.equal(response.status,400);
  assert.equal(typeof(await response.json()).error,'string');
 }
});
test('Somali is the default language and English lives at /en',async()=>{
 const home=await(await fetch(base+'/')).text();
 assert.ok(home.includes('<html lang="so"'));
 assert.ok(home.includes('Isbeddelku adiga ayuu kaa bilaabmaa.'));
 assert.ok(home.includes('Doorashooyinka'));
 const login=await(await fetch(base+'/login')).text();
 assert.ok(login.includes('Ku biir XIS'));assert.ok(!login.includes('Join XIS'));
 const english=await(await fetch(base+'/en')).text();
 assert.ok(english.includes('Real change starts with you.'));assert.ok(english.includes('Join XIS'));
 for(const html of [home,english]){assert.ok(html.includes('hrefLang="so" href="https://xis.so"'));assert.ok(html.includes('hrefLang="en" href="https://xis.so/en"'));}
 const old=await fetch(base+'/so',{redirect:'manual'});
 assert.equal(old.status,308);assert.equal(old.headers.get('location'),'/');
});
