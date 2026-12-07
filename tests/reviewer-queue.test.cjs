const test = require('node:test');
const assert = require('node:assert/strict');
const {createApp} = require('./support.cjs');

test('requester cannot render the reviewer queue', () => {
 const app=createApp(); app.run('state.currentUser = USERS[0]');
 assert.match(app.run('renderQueuePage()'), /You do not have access/);
});
test('reviewer sees all requests in descending priority order', () => {
 const app=createApp(); app.run('state.currentUser = USERS[2]; state.requests[3].a = {sa:5,bp:5,cx:5,rr:5,sv:5}');
 const html=app.run('renderQueuePage()');
 assert.equal((html.match(/data-go="review"/g)||[]).length,4);
 assert.ok(html.indexOf('AIF-0004') < html.indexOf('AIF-0003'));
 assert.ok(html.indexOf('AIF-0003') < html.indexOf('AIF-0001'));
});
test('status filter displays matching requests and explains empty results', () => {
 const app=createApp(); app.run('state.currentUser = USERS[2]; state.values.filter="delivered"');
 const html=app.run('renderQueuePage()');
 assert.match(html,/AIF-0004/); assert.doesNotMatch(html,/AIF-0001/);
 app.run('state.values.filter="declined"');
 assert.match(app.run('renderQueuePage()'), /No requests match the selected status/);
});
