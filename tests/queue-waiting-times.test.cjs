const test=require('node:test');
const assert=require('node:assert/strict');
const {createApp}=require('./support.cjs');
function manager() {const app=createApp();app.run('state.currentUser=USERS[2];state.page="queue"');return app;}
test('day counts handle today, leap days, future and unavailable dates',()=>{
 const app=manager();
 assert.equal(app.run('getSubmissionAgeDays("2026-12-01","2026-12-10")'),9);
 assert.equal(app.run('getSubmissionAgeDays("2026-12-10","2026-12-10")'),0);
 assert.equal(app.run('getSubmissionAgeDays("2024-02-28","2024-03-01")'),2);
 assert.equal(app.run('getSubmissionAgeDays("2027-01-01","2026-12-10")'),0);
 for(const value of ['not-a-date','2026-02-30','2026-13-01','2026-1-01','']) assert.equal(app.run(`getSubmissionAgeDays(${JSON.stringify(value)})`),null);
});
test('oldest first reorders records without changing the saved collection',()=>{
 const app=manager();app.run('state.values.sort="oldest"');const html=app.run('renderQueuePage()');
 assert.ok(html.indexOf('AIF-0004')<html.indexOf('AIF-0003'));
 assert.ok(html.indexOf('AIF-0003')<html.indexOf('AIF-0001'));
 assert.equal(app.run('state.requests[0].id'),1);
 assert.match(html,/Days since submission/);assert.match(html,/2026-09-15/);
});
test('initial assessment filter excludes completed, scored and requester-blocked records',()=>{
 const app=manager();app.run('state.values.filter="unassessed";state.values.sort="oldest"');
 const html=app.run('renderQueuePage()');assert.match(html,/AIF-0001/);assert.match(html,/AIF-0002/);assert.doesNotMatch(html,/AIF-0003|AIF-0004/);
 app.run('state.requests[0].status="needs_information";state.requests[1].a={sa:5,bp:5,cx:5,rr:5,sv:5}');
 assert.match(app.run('renderQueuePage()'),/No requests match/);
});
test('changing sort retains status filter and changing filter retains sort and focus',()=>{
 const app=manager();app.run('state.values.filter="delivered"');
 app.dispatch('change',{target:{id:'queue-sort',value:'oldest',dataset:{}}});
 assert.equal(app.run('state.values.filter'),'delivered');assert.equal(app.run('state.values.sort'),'oldest');
 assert.equal(app.element('#queue-sort').focused,true);
 app.dispatch('change',{target:{id:'flt',value:'unassessed',dataset:{}}});
 assert.equal(app.run('state.values.sort'),'oldest');assert.equal(app.element('#flt').focused,true);
 assert.match(app.element('#main').innerHTML,/2 opportunities shown/);
});
test('priority remains the default and ties favour the oldest request',()=>{
 const app=manager();const html=app.run('renderQueuePage()');
 assert.match(html,/value="priority" selected/);
 assert.ok(html.indexOf('AIF-0004')<html.indexOf('AIF-0003'));
 assert.ok(html.indexOf('AIF-0003')<html.indexOf('AIF-0001'));
});
test('missing or invalid submission dates are explained and sort to the end',()=>{
 const app=manager();app.run('state.values.sort="oldest";state.requests[0].date="<img src=x>"');
 const html=app.run('renderQueuePage()');assert.match(html,/Date unavailable/);assert.match(html,/Unknown/);assert.doesNotMatch(html,/<img/);
 assert.ok(html.indexOf('AIF-0002')<html.indexOf('AIF-0001'));
});
