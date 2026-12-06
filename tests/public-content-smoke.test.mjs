// Read-only acceptance against the real published, anonymous directory.
// Run a built local server, then: node --test tests/public-content-smoke.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const base = new URL(process.env.PUBLIC_CONTENT_BASE || "http://127.0.0.1:3124");
assert.ok((base.protocol === "https:" && ["xis.so", "www.xis.so"].includes(base.hostname)) || (base.protocol === "http:" && base.hostname === "127.0.0.1"));
const browserConfig = readFileSync(new URL("../src/lib/supabase/client.ts", import.meta.url), "utf8");
const url = process.env.NEXT_PUBLIC_SUPABASE_URL || browserConfig.match(/const projectUrl="([^"]+)"/)[1];
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || browserConfig.match(/const publishableKey="([^"]+)"/)[1];
assert.equal(new URL(url).hostname, "ysisqvhtnwjcaklmjxrp.supabase.co");
const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
const escape = value => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#x27;");
async function published(table, field) {
  const result = await db.from(table).select(field).eq("status", "published");
  assert.equal(result.error, null, "Anonymous published-data read must succeed");
  return result.data.map(row => row[field]);
}
async function page(path, cookie = "") {
  const response = await fetch(new URL(path, base), { headers: cookie ? { Cookie: cookie } : {}, signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200);
  const html = await response.text();
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1];
  assert.ok(main, "The response must contain real server-rendered main content");
  assert.equal((main.match(/<h1\b/g) || []).length, 1);
  assert.ok((main.match(/<h2\b/g) || []).length >= 3);
  assert.ok(main.replace(/<[^>]*>/g, " ").trim().split(/\s+/).length >= 200);
  assert.ok(html.match(/<title>([^<]*)<\/title>/)[1].length <= 60);
  assert.ok(html.includes(`href="https://xis.so${path}"`), "Canonical must identify this public page");
  assert.ok(!main.includes("Xogta hadda lama soo qaadi karo"), "Do not pass a database failure as an empty directory");
  assert.ok(!main.includes("Xogta gobollada hadda lama soo qaadi karo"));
  assert.ok(!main.includes("Xogta laamaha dibadda hadda lama soo qaadi karo"));
  return { main, response };
}

test("About has substantive public text and source-navigation links in raw HTML", async () => {
  const { main } = await page("/about");
  for (const target of ["/documents", "/regions", "/leadership", "/contact"]) assert.ok(main.includes(`href="${target}"`));
});

test("Regions and branches match anonymous published records before JavaScript", async () => {
  const [regions, branches, rendered] = await Promise.all([published("regions", "name_so"), published("branches", "name_so"), page("/regions")]);
  for (const name of [...regions, ...branches]) assert.ok(rendered.main.includes(escape(name)));
  if (!branches.length) assert.ok(rendered.main.includes("Weli laan dibadeed laguma daabicin boggan"));
  assert.ok(!rendered.main.includes("Masuul wali lama magacaabin"));
  assert.ok(rendered.response.headers.get("cache-control")?.includes("no-store"));
});

test("Leadership distinguishes no published records from appointment/election claims", async () => {
  const [leaders, rendered] = await Promise.all([published("leaders", "full_name"), page("/leadership")]);
  for (const name of leaders) assert.ok(rendered.main.includes(escape(name)));
  if (!leaders.length) assert.ok(rendered.main.includes("Weli hoggaan laguma daabicin boggan"));
  assert.ok(!rendered.main.includes("kadib doorashada xubnaha"));
  assert.ok(rendered.response.headers.get("cache-control")?.includes("no-store"));
  const withUnrelatedCookie = await page("/leadership", "sb-unrelated-auth-token=invalid-test-value");
  assert.equal(withUnrelatedCookie.main, rendered.main);
});

test("Contact keeps verified public channels and useful support instructions", async () => {
 const {main}=await page('/contact');
 for(const target of ['mailto:info@xis.so','mailto:support@xis.so','/privacy','/delete-account']) assert.ok(main.includes(`href="${target}"`));
});
for(const [path,table,field,empty] of [['/candidates','candidates','full_name','Wali musharrax lama daabicin'],['/news','posts','title_so','Wali war lama daabicin']]) {
 test(`${path} exposes only anonymous published records in server HTML`, async()=>{
  const [names,rendered]=await Promise.all([published(table,field),page(path)]);
  for(const name of names) assert.ok(rendered.main.includes(escape(name)));
  if(!names.length) assert.ok(rendered.main.includes(empty));
  assert.ok(rendered.response.headers.get('cache-control')?.includes('no-store'));
  assert.ok(!rendered.main.includes('Xogta ayaa la soo qaadayaa'));
  const unrelated=await page(path,'sb-unrelated-auth-token=invalid-test-value');
  assert.equal(unrelated.main,rendered.main);
 });
}

test("Published news cover images are loadable through the image optimiser", async()=>{
 const {main}=await page('/news');
 const sources=[...main.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)].map(match=>match[1].replaceAll('&amp;','&'));
 for(const source of sources){
  const imageUrl=new URL(source,base);
  assert.equal(imageUrl.origin,base.origin);
  const response=await fetch(imageUrl,{signal:AbortSignal.timeout(20000)});
  assert.equal(response.status,200,'Published cover must load');
  assert.ok(response.headers.get('content-type')?.startsWith('image/'));
 }
});
