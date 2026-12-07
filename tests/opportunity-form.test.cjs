const test = require('node:test');
const assert = require('node:assert/strict');
const {createApp} = require('./support.cjs');

test('all six required fields have validation errors', () => {
    const app = createApp();
    assert.equal(app.run('Object.keys(validateOpportunity({})).length'), 6);
});

test('short descriptions fail and complete submissions pass', () => {
    const app = createApp();
    app.run('globalThis.values = {title:"Title", desc:"Too short", team:"Estates", src:"staff", pd:"no", fd:"unsure"}');
    assert.match(app.run('validateOpportunity(values).desc'), /30 characters/);
    app.run('values.desc = "A detailed account of a repetitive task that needs improvement."');
    assert.equal(app.run('Object.keys(validateOpportunity(values)).length'), 0);
});

test('invalid submissions retain values, focus errors and do not create records', () => {
    const app = createApp();
    app.run('state.currentUser = USERS[0]; state.page = "submit"');
    app.element('#title').value = 'Preserved title';
    app.run('submitIdea()');
    assert.equal(app.run('state.values.title'), 'Preserved title');
    assert.equal(app.run('state.requests.length'), 4);
    assert.equal(app.element('#errsum').focused, true);
    assert.match(app.element('#main').innerHTML, /Preserved title/);
});
