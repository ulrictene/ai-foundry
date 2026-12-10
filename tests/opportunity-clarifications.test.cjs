const test = require('node:test');
const assert = require('node:assert/strict');
const {createApp} = require('./support.cjs');
function manager() {
    const app = createApp();
    app.run('state.currentUser=USERS[2];state.page="review";state.selectedId=1;state.requests[0].status="in_review"');
    return app;
}
function ask(app, text='How many bookings are handled each week?') {
    app.element('#clarification').value=text;
    app.run('askClarification(1)');
}
test('question moves a request to awaiting information and persists it', () => {
    const app=manager(); ask(app);
    assert.equal(app.run('getRequest(1).status'),'needs_information');
    assert.equal(JSON.parse(app.saved.get('aif')).requests[0].clarifications.length,1);
    assert.match(app.run('renderReviewPage()'),/Awaiting the requester/);
    assert.doesNotMatch(app.run('renderReviewPage()'),/data-act="decide"/);
    app.run('saveAssessment(1,true)');
    assert.equal(app.run('getRequest(1).status'),'needs_information');
});
test('owner response resumes review and retains the question and answer after reload', () => {
    const app=manager(); ask(app);
    app.run('state.currentUser=USERS[0];state.page="detail"');
    assert.match(app.run('renderDetailsPage()'),/Send response/);
    app.element('#clarification').value='Around 25 bookings per week.';
    app.run('answerClarification(1);state.requests=createSampleRequests();loadData()');
    assert.equal(app.run('getRequest(1).status'),'in_review');
    assert.equal(app.run('getRequest(1).clarifications[0].answer.text'),'Around 25 bookings per week.');
    assert.match(app.run('renderDetailsPage()'),/25 bookings/);
});
test('repeated clarification rounds preserve history and do not duplicate pending questions', () => {
    const app=manager(); ask(app); ask(app);
    assert.equal(app.run('getRequest(1).clarifications.length'),1);
    app.run('state.currentUser=USERS[0]'); app.element('#clarification').value='25'; app.run('answerClarification(1)');
    app.run('state.currentUser=USERS[2]'); ask(app,'How long does each booking take?');
    assert.equal(app.run('getRequest(1).clarifications.length'),2);
});
test('wrong owner, engineer, signed-out user and closed requests cannot change the exchange', () => {
    const app=manager(); ask(app);
    for (const user of ['USERS[1]','USERS[3]','null']) {
        app.run(`state.currentUser=${user}`); app.element('#clarification').value='Unauthorised';
        app.run('answerClarification(1);askClarification(1)');
        assert.equal(app.run('getRequest(1).clarifications[0].answer'),null);
    }
    app.run('state.currentUser=USERS[2];getRequest(1).status="approved"'); ask(app);
    assert.equal(app.run('getRequest(1).clarifications.length'),1);
});
test('empty and overlong messages fail with an accessible error and no transition', () => {
    const app=manager();
    for(const value of ['   ','x'.repeat(2001)]) {
        ask(app,value);
        assert.equal(app.run('getRequest(1).status'),'in_review');
        assert.equal(app.element('#errsum').focused,true);
    }
});
test('failed question or reply save preserves text and does not transition state', () => {
    const app=manager(); app.failWrites(true); ask(app);
    assert.equal(app.run('getRequest(1).status'),'in_review');
    assert.match(app.run('state.errors.clarification'),/could not save/);
    app.failWrites(false); ask(app);
    app.run('state.currentUser=USERS[0];state.page="detail"'); app.element('#clarification').value='My answer';
    app.failWrites(true); app.run('answerClarification(1)');
    assert.equal(app.run('getRequest(1).status'),'needs_information');
    assert.equal(app.run('state.values.clarification'),'My answer');
});
test('leadership questions resume escalation and message markup is escaped', () => {
    const app=manager(); app.run('state.currentUser=USERS[4];getRequest(1).status="escalated"'); ask(app,'<img src=x>');
    app.run('state.currentUser=USERS[0];state.page="detail"');
    assert.match(app.run('renderDetailsPage()'),/&lt;img/);
    assert.doesNotMatch(app.run('renderDetailsPage()'),/<img/);
    app.element('#clarification').value='Details'; app.run('answerClarification(1)');
    assert.equal(app.run('getRequest(1).status'),'escalated');
});
