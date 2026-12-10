const test = require('node:test');
const assert = require('node:assert/strict');
const {createApp} = require('./support.cjs');
function ready() {
 const app=createApp(); app.run('state.currentUser=USERS[0];state.page="submit"');
 for(const [key,value] of Object.entries({title:'New opportunity',desc:'A sufficiently detailed explanation of a repetitive manual task.',team:'Estates'})) app.element('#'+key).value=value;
 for(const [key,value] of Object.entries({src:'staff',pd:'no',fd:'unsure'})) app.element(`input[name="${key}"]:checked`).value=value;
 return app;
}
test('successful save stores a record before confirming receipt and survives reload', () => {
 const app=ready(); app.run('submitIdea()');
 assert.equal(JSON.parse(app.saved.get('aif')).requests.length,5);
 assert.equal(app.run('state.selectedId'),5);
 assert.match(app.element('#main').innerHTML,/We have received your request/);
 app.run('state.requests=createSampleRequests();loadData()');
 assert.equal(app.run('state.requests[4].title'),'New opportunity');
});
test('storage failure retains answers, creates no record and does not confirm receipt', () => {
 const app=ready(); app.failWrites(true); app.run('submitIdea()');
 assert.equal(app.run('state.requests.length'),4);
 assert.equal(app.run('state.page'),'submit');
 assert.equal(app.run('state.values.title'),'New opportunity');
 assert.match(app.element('#main').innerHTML,/We could not save your request/);
 assert.doesNotMatch(app.element('#main').innerHTML,/We have received your request/);
 assert.equal(app.element('#errsum').focused,true);
});
test('retry after a storage failure creates one record with the next reference', () => {
 const app=ready(); app.failWrites(true); app.run('submitIdea()');
 app.failWrites(false); app.run('submitIdea()');
 assert.equal(app.run('state.requests.length'),5);
 assert.match(app.element('#main').innerHTML,/AIF-0005/);
});
test('corrupt saved JSON preserves the sample records without crashing', () => {
 const app=createApp(); app.saved.set('aif','{invalid'); app.run('loadData()');
 assert.equal(app.run('state.requests.length'),4);
});
