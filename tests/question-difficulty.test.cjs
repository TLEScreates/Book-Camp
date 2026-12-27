const assert=require('node:assert/strict');
const path=require('node:path');
const roots=[
 ['3-4/from-head-to-toe/battle', {easy:12,medium:24,hard:12}, 16],
 ['3-4/petes-a-pizza/delivery', {easy:10,medium:20,hard:10}, 16],
 ['3-4/sneezy-the-snowman/snow', {easy:30,medium:60,hard:30}, 20],
 ['5-6/big-pumpkin/garden', {E:24,M:66,H:30}, 20],
 ['5-6/secret-pizza-party/heist', {easy:56,medium:60,hard:56}, 20]
];
const normalize=s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const seen=new Map();
for(const [bank,distribution,wordLimit] of roots){
 const questions=require(path.join(__dirname,'../grades',bank+'-questions.js'));
 const levels={};
 for(const q of questions){
  const prompt=q.q||q.en||q.question;
  const level=q.difficulty||q.level;
  levels[level]=(levels[level]||0)+1;
  const key=normalize(prompt);
  assert.ok(key&&!seen.has(key),'Duplicate prompt: '+prompt+' in '+bank+' and '+seen.get(key));
  seen.set(key,bank);
  assert.ok(prompt.split(/\s+/).length<=wordLimit,'Prompt too long: '+prompt);
  const opts=q.answer?[q.answer,...q.options]:q.options.map(o=>Array.isArray(o)?o[0]:typeof o==='object'?o.en:o);
  assert.equal(opts.length,4);
  assert.ok(opts.every(s=>s.trim().length>0));
  assert.equal(new Set(opts.map(normalize)).size,4,'Duplicate answer choice: '+prompt);
  if(q.ko)assert.match(q.ko,/[가-힣]/u);
  if(bank.includes('garden')||bank.includes('heist'))assert.ok(opts.every(s=>!/[가-힣]/u.test(s)));
  if(q.translation)assert.ok(q.options.every(o=>!o.ko),'Translation answer must not contain Korean hints');
 }
 assert.deepEqual(levels,distribution);
}
assert.equal(seen.size,500);
console.log('PASS: 500 unique normalized prompts, four distinct choices each, preserved question counts and tiers, short wording, correct language formats.');
