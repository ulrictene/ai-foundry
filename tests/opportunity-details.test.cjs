const test = require('node:test');
const assert = require('node:assert/strict');
const {createApp} = require('./support.cjs');

test('owner can read the submitted fields and reference', () => {
 const app=createApp(); app.run('state.currentUser=USERS[0];state.selectedId=1');
 const html=app.run('renderDetailsPage()');
 for(const text of ['AIF-0001','Estates','Submitted directly by me','Estates staff copy booking details']) assert.ok(html.includes(text));
});
test('other owners, unknown records and signed-out views do not reveal details', () => {
 const app=createApp();
 for(const setup of ['state.currentUser=USERS[0];state.selectedId=2','state.selectedId=9999','state.currentUser=null;state.selectedId=1']) {
  app.run(setup); const html=app.run('renderDetailsPage()');
  assert.match(html,/Page not found/); assert.doesNotMatch(html,/What you submitted/);
 }
});
test('unknown status does not crash and submitted markup is escaped', () => {
 const app=createApp(); app.run('state.currentUser=USERS[0];state.selectedId=1;state.requests[0].status="unexpected";state.requests[0].title="<img src=x>";state.requests[0].desc="<script>alert(1)</script>"');
 const html=app.run('renderDetailsPage()');
 assert.match(html,/Contact the Foundry/); assert.match(html,/&lt;img/); assert.doesNotMatch(html,/<script>|<img/);
});
