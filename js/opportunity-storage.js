"use strict";

function loadData() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            const parsed = JSON.parse(saved);

            if (parsed && Array.isArray(parsed.requests)) {
                state.requests = parsed.requests;
            }
        }
    } catch (error) {
        console.error("Could not load saved data:", error);
    }
}

function saveData(requests = state.requests) {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify({
                requests
            })
        );
        return true;
    } catch (error) {
        console.error("Could not save data:", error);
        return false;
    }
}
