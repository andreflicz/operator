// a heavy, lived-in seed (months of journal, tasks, Op chat, money, clients) for timing the app
module.exports = function(){
  const day = (n) => { const x = new Date(); x.setDate(x.getDate() - n); return x.toISOString().slice(0, 10); };
  const money = require('./r79-seed')();
  const words = 'shoot went well today got the b-roll for the client then edited three reels and planned next week content the app should feel faster and the journal is where I think things through'.split(' ');
  const txt = (n, k) => { let s = []; for(let i = 0; i < n; i++) s.push(words[(i*7 + k*13) % words.length]); return s.join(' ')+'.'; };
  const entries = [];
  for(let i = 0; i < 900; i++) entries.push({id:'j'+i, date:day(Math.floor(i/3)), timestamp:Date.now() - i*8*3600000, text:txt(40 + (i % 9)*25, i), title:'', type:'freeform', mood:i % 11===0 ? 'updates' : '', photos:[]});
  const tasks = [];
  for(let i = 0; i < 600; i++) tasks.push({id:'t'+i, title:'Task '+i+' '+txt(5, i), status:i < 450 ? 'done' : i < 560 ? 'backlog' : 'today', priority:['low','med','high'][i % 3], createdAt:day(i % 120), completedAt:i < 450 ? day(i % 120) : null, deadline:i % 4 ? day(-(i % 20)) : null, clients:[], notes:''});
  const chat = [];
  for(let i = 0; i < 2500; i++) chat.push({r:i % 2 ? 'op' : 'me', t:txt(12 + i % 30, i), at:Date.now() - (2500 - i)*600000});
  const clients = [];
  for(let i = 0; i < 12; i++) clients.push({id:'c'+i, name:'Client '+i, business:'Client Biz '+i, stage:'active', status:'active', mrr:1800, billingDay:(i % 28) + 1, startDate:day(200), createdAt:day(200),
    deliverables:[{id:'d'+i, title:'12 reels', recurring:true, type:'reels', target:12, monthlyTarget:12, log:[]}], touchpoints:Array.from({length:40}, (_, k) => ({id:'tp'+i+'_'+k, date:day(k*3), note:'call'}))});
  return Object.assign({}, money, {
    profile:{name:'Andre'},
    journal:{types:[{id:'updates', label:'Updates', emoji:'📣'}], updatesType:'updates', entries},
    tasks:{items:tasks},
    focus:{opChat:chat, sessions:Array.from({length:800}, (_, k) => ({id:'s'+k, start:Date.now() - k*20*3600000, end:Date.now() - k*20*3600000 + 3600000, date:day(Math.floor(k*20/24))}))},
    business:Object.assign({}, money.business, {clients, pipeline:[]})
  });
};
