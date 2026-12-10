const test=require('node:test');
const assert=require('node:assert/strict');
const {createApp}=require('./support.cjs');
function requester() { const app=createApp(); app.run('state.currentUser=USERS[0];navigate("submit")'); return app; }
function fill(app) {
    for(const [key,value] of Object.entries({title:'Draft opportunity',desc:'A sufficiently detailed explanation of a repetitive task.',team:'Estates'})) app.element('#'+key).value=value;
    for(const [key,value] of Object.entries({src:'staff',pd:'no',fd:'unsure'})) app.element(`input[name="${key}"]:checked`).value=value;
}
test('navigation preserves unfinished answers without adding a submitted request',()=>{
    const app=requester(); fill(app); app.run('navigate("mine");navigate("submit")');
    assert.equal(app.run('state.values.title'),'Draft opportunity');
    assert.equal(app.run('state.requests.length'),4);
    assert.match(app.element('#main').innerHTML,/Draft saved/);
});
test('input handler autosaves all fields and a fresh session restores them',()=>{
    const app=requester(); fill(app); app.dispatch('input',{target:{id:'title'}});
    const next=createApp(); next.saved.set('aif:draft:priya',app.saved.get('aif:draft:priya'));
    next.run('state.currentUser=USERS[0];navigate("submit")');
    assert.equal(next.run('state.values.title'),'Draft opportunity');
    assert.equal(next.run('state.values.fd'),'unsure');
    assert.equal(next.run('state.requests.length'),4);
});
test('drafts are isolated by identity and saved on sign-out',()=>{
    const app=requester(); fill(app); app.run('signOut();state.currentUser=USERS[1];navigate("submit")');
    assert.equal(app.run('state.values.title'),undefined);
    app.run('state.page="mine";state.currentUser=USERS[0];navigate("submit")');
    assert.equal(app.run('state.values.title'),'Draft opportunity');
});
test('successful submission clears draft without recapturing it',()=>{
    const app=requester(); fill(app); app.run('saveOpportunityDraft();submitIdea();navigate("submit")');
    assert.equal(app.run('state.requests.length'),5);
    assert.equal(app.run('Object.keys(state.values).length'),0);
    assert.deepEqual(JSON.parse(app.saved.get('aif:draft:priya')),{});
});
test('failed submission keeps the draft and can be retried',()=>{
    const app=requester(); fill(app); app.run('saveOpportunityDraft()'); app.failWrites(true);
    app.run('submitIdea()'); assert.equal(app.run('state.values.title'),'Draft opportunity');
    assert.equal(app.run('state.requests.length'),4);
    app.failWrites(false); app.run('submitIdea()'); assert.equal(app.run('state.requests.length'),5);
});
test('failed draft writes keep in-tab answers and warn before refresh',()=>{
    const app=requester(); fill(app); app.failWrites(true); app.dispatch('input',{target:{id:'title'}});
    assert.match(app.element('#draft-status').textContent,/could not be saved/);
    let prevented=false; app.dispatchWindow('beforeunload',{preventDefault(){prevented=true}}); assert.ok(prevented);
    app.run('navigate("mine");navigate("submit")'); assert.equal(app.run('state.values.title'),'Draft opportunity');
});
test('explicit discard clears the form and stored draft',()=>{
    const app=requester(); fill(app); app.run('saveOpportunityDraft();discardOpportunityDraft()');
    assert.equal(app.run('Object.keys(state.values).length'),0);
    assert.deepEqual(JSON.parse(app.saved.get('aif:draft:priya')),{});
});
test('corrupt stored draft is ignored and saved markup stays escaped',()=>{
    const app=createApp();app.saved.set('aif:draft:priya','{broken');
    app.run('state.currentUser=USERS[0];navigate("submit")');assert.equal(app.run('Object.keys(state.values).length'),0);
    const next=createApp();next.saved.set('aif:draft:priya',JSON.stringify({title:'<img src=x>',extra:'ignored'}));
    next.run('state.currentUser=USERS[0];navigate("submit")');
    assert.match(next.element('#main').innerHTML,/&lt;img/);assert.doesNotMatch(next.element('#main').innerHTML,/<img/);
    assert.equal(next.run('state.values.extra'),undefined);
});
test('failed draft removal is disclosed rather than claiming it was removed',()=>{
    const app=requester(); fill(app); app.run('saveOpportunityDraft()');app.failWrites(true);
    app.run('discardOpportunityDraft()');assert.match(app.element('#main').innerHTML,/could not be removed/);
    assert.equal(JSON.parse(app.saved.get('aif:draft:priya')).title,'Draft opportunity');
    app.failWrites(false);app.run('discardOpportunityDraft()');assert.deepEqual(JSON.parse(app.saved.get('aif:draft:priya')),{});
});
