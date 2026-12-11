"use strict";

function canAskClarification(request) {
    if (request.status === "needs_information") return false;
    return (getRole() === "Digital Project Manager" &&
        ["submitted", "in_review", "escalated"].includes(request.status)) ||
        (getRole() === "Foundry leadership" && request.status === "escalated");
}

function renderClarifications(request, requesterView) {
    const history = request.clarifications || [];
    const waiting = request.status === "needs_information";
    const canAnswer = requesterView && request.by === state.currentUser?.id && waiting;
    const canAsk = !requesterView && canAskClarification(request);
    if (!history.length && !canAsk) return "";

    let html = '<section class="panel"><h2>Questions and responses</h2>';
    for (const item of history) {
        html += `<p><strong>Question from ${escapeHTML(getUserName(item.by))}</strong>
            (${escapeHTML(item.on)})</p>
            <p class="preserve-lines">${escapeHTML(item.question)}</p>`;
        html += item.answer
            ? `<p><strong>Response from ${escapeHTML(getUserName(item.answer.by))}</strong>
                (${escapeHTML(item.answer.on)})</p>
                <p class="preserve-lines">${escapeHTML(item.answer.text)}</p>`
            : '<p><strong>Awaiting the requester’s response.</strong></p>';
    }
    if (canAnswer || canAsk) {
        html += field("clarification", canAnswer ? "Your response" : "Question for the requester",
            "Give enough detail to resolve the question. Maximum 2,000 characters.",
            state.errors?.clarification,
            `<textarea id="clarification" rows="4" maxlength="2000">${escapeHTML(state.values.clarification || "")}</textarea>`, true);
        html += `<button class="btn" data-act="${canAnswer ? "answer-clarification" : "ask-clarification"}"
            data-id="${request.id}">${canAnswer ? "Send response" : "Request more information"}</button>`;
    }
    if (waiting) html += '<p>Assessment can resume once the requester responds.</p>';
    return html + '</section>';
}

function saveClarificationChange(request, updated, message, page) {
    const candidates = state.requests.map(item => item.id === request.id ? updated : item);
    if (!saveData(candidates)) {
        state.errors = {clarification: "We could not save this message. Your text is still here. Please try again."};
        render();
        return false;
    }
    state.requests = candidates;
    showMessage(message);
    navigate(page, request.id);
    return true;
}

function readClarificationText() {
    const text = getValue("clarification").trim();
    state.values.clarification = text;
    if (!text || text.length > 2000) {
        state.errors = {clarification: "Enter a message between 1 and 2,000 characters."};
        render();
        return null;
    }
    return text;
}

function askClarification(id) {
    const request = getRequest(id);
    if (!request || !canAskClarification(request)) return;
    const text = readClarificationText();
    if (text === null) return;
    const updated = {
        ...request,
        status: "needs_information",
        next: "Please answer the Foundry’s question below so assessment can continue.",
        clarifications: [...(request.clarifications || []), {
            question: text, by: state.currentUser.id, on: getToday(),
            resumeStatus: request.status === "escalated" ? "escalated" : "in_review",
            answer: null
        }]
    };
    saveClarificationChange(request, updated, "Question saved. The requester can see it in My requests.", "review");
}

function answerClarification(id) {
    const request = getRequest(id);
    if (!request || request.by !== state.currentUser?.id || request.status !== "needs_information") return;
    const history = request.clarifications || [];
    const last = history[history.length - 1];
    if (!last || last.answer) return;
    const text = readClarificationText();
    if (text === null) return;
    const updated = {
        ...request,
        status: last.resumeStatus === "escalated" ? "escalated" : "in_review",
        next: "Your response has been received. The Foundry will continue its review.",
        clarifications: [...history.slice(0, -1), {
            ...last, answer: {text, by: state.currentUser.id, on: getToday()}
        }]
    };
    saveClarificationChange(request, updated, "Your response has been saved for the Foundry to review.", "detail");
}
