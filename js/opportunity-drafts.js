"use strict";

const OPPORTUNITY_DRAFT_FIELDS = ["title", "desc", "team", "src", "pd", "fd"];
const opportunityDrafts = new Map();
const unsavedOpportunityDrafts = new Set();
const unclearedOpportunityDrafts = new Set();

function opportunityDraftKey() {
    return state.currentUser ? `${STORAGE_KEY}:draft:${state.currentUser.id}` : null;
}

function readOpportunityDraft() {
    const key = opportunityDraftKey();
    if (!key) return {};
    if (opportunityDrafts.has(key)) return {...opportunityDrafts.get(key)};
    try {
        const saved = JSON.parse(localStorage.getItem(key) || "null");
        const values = {};
        for (const name of OPPORTUNITY_DRAFT_FIELDS) {
            if (typeof saved?.[name] === "string") values[name] = saved[name];
        }
        opportunityDrafts.set(key, values);
        return {...values};
    } catch {
        return {};
    }
}

function draftStatusText() {
    const key = opportunityDraftKey();
    if (key && unclearedOpportunityDrafts.has(key)) {
        return "The draft is cleared in this tab, but could not be removed from browser storage. Try discarding again before closing.";
    }
    if (key && unsavedOpportunityDrafts.has(key)) {
        return "Your answers are kept in this tab, but could not be saved for a refresh. Keep this tab open and try again.";
    }
    const values = key && opportunityDrafts.get(key);
    return values && Object.values(values).some(value => value.trim())
        ? "Draft saved in this browser. It has not been submitted to the Foundry."
        : "Your unfinished answers will be saved in this browser for this test identity.";
}

function clearOpportunityDraft() {
    const key = opportunityDraftKey();
    if (!key) return true;
    opportunityDrafts.set(key, {});
    unsavedOpportunityDrafts.delete(key);
    // A tombstone also works when removing an item is unavailable.
    try {
        localStorage.setItem(key, "{}");
        unclearedOpportunityDrafts.delete(key);
        return true;
    } catch {
        unclearedOpportunityDrafts.add(key);
        return false;
    }
}

function saveOpportunityDraft() {
    const key = opportunityDraftKey();
    if (!key || state.page !== "submit") return;
    const values = {
        title: getValue("title"), desc: getValue("desc"), team: getValue("team"),
        src: getSelectedRadio("src"), pd: getSelectedRadio("pd"), fd: getSelectedRadio("fd")
    };
    opportunityDrafts.set(key, values);
    try {
        localStorage.setItem(key, JSON.stringify(values));
        unsavedOpportunityDrafts.delete(key);
        unclearedOpportunityDrafts.delete(key);
    } catch {
        unsavedOpportunityDrafts.add(key);
    }
    const status = document.getElementById("draft-status");
    if (status) status.textContent = draftStatusText();
}

function discardOpportunityDraft() {
    if (!state.currentUser || state.page !== "submit") return;
    // Keep a restorable in-memory tombstone even if browser storage fails.
    clearOpportunityDraft();
    state.values = {};
    state.errors = null;
    render();
}

document.addEventListener("input", event => {
    if (OPPORTUNITY_DRAFT_FIELDS.includes(event.target.id) ||
        ["src", "pd", "fd"].includes(event.target.name)) saveOpportunityDraft();
});

window.addEventListener?.("beforeunload", event => {
    if (unsavedOpportunityDrafts.size || unclearedOpportunityDrafts.size) {
        event.preventDefault();
        event.returnValue = "";
    }
});
