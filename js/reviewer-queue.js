"use strict";

function renderQueuePage() {
    if (!hasRole(QUEUE_ROLES)) {
        return renderAccessDenied();
    }

    const filter = state.values.filter || "";
    const sort = state.values.sort === "oldest" ? "oldest" : "priority";
    const requests = sortQueueEntries(
        filterQueueRequests(state.requests, filter).map(request => {
            const score = calculateScore(request.a);
            return {request, score, priority: score !== null && score >= 70};
        }), sort
    );

    let html = `
        <h1>Foundry queue</h1>

        <div>
            <label for="flt">Filter by status</label>

            <select id="flt" style="width:auto">
                <option value="">All statuses</option>
                <option value="unassessed" ${filter === "unassessed" ? "selected" : ""}>
                    Awaiting initial assessment
                </option>
    `;

    Object.entries(STATUSES).forEach(([key, value]) => {
        html += `
            <option value="${key}" ${filter === key ? "selected" : ""}>
                ${value[0]}
            </option>
        `;
    });

    html += `
            </select>
        </div>

        <div>
            <label for="queue-sort">Sort requests</label>
            <select id="queue-sort" style="width:auto">
                <option value="priority" ${sort === "priority" ? "selected" : ""}>Priority score first</option>
                <option value="oldest" ${sort === "oldest" ? "selected" : ""}>Oldest first</option>
            </select>
        </div>
        <p role="status">${requests.length} ${requests.length === 1 ? "opportunity" : "opportunities"} shown.</p>
        <p>
            ${sort === "oldest" ? "Oldest submissions are listed first." : "Priority review candidates are listed first; equal scores use the oldest submission first."}
            Days since submission is the total age of a request, including time awaiting a response or after a decision.
            Awaiting initial assessment shows Submitted or In review requests without a complete score.
            Scores guide the reviewer; they do not automatically decide the outcome.
        </p>

        <div class="tw">
            <table>
                <caption class="help">
                    All requests in the Foundry
                </caption>

                <thead>
                    <tr>
                        <th scope="col">Reference</th>
                        <th scope="col">Title</th>
                        <th scope="col">Requester</th>
                        <th scope="col">Team</th>
                        <th scope="col">Status</th>
                        <th scope="col">Submitted</th>
                        <th scope="col">Days since submission</th>
                        <th scope="col">Score out of 100</th>
                        <th scope="col">Priority</th>
                    </tr>
                </thead>

                <tbody>
    `;

    if (!requests.length) {
        html += '<tr><td colspan="9">No requests match the selected status.</td></tr>';
    }

    requests.forEach(({ request, score, priority }) => {
        html += `
            <tr>
                <th scope="row">${getReference(request)}</th>

                <td>
                    <button
                        class="link"
                        data-go="review"
                        data-id="${request.id}"
                    >
                        ${escapeHTML(request.title)}
                    </button>
                </td>

                <td>${getUserName(request.by)}</td>

                <td>${escapeHTML(request.team)}</td>

                <td>${statusHTML(request.status)}</td>
                <td>${submissionTimestamp(request.date) === null ? "Date unavailable" : escapeHTML(request.date)}</td>
                <td>${getSubmissionAgeDays(request.date) ?? "Unknown"}</td>

                <td>${score === null ? "Not scored" : score}</td>

                <td>
                    ${priority ? priorityHTML(score) : "–"}
                </td>
            </tr>
        `;
    });

    html += "</tbody></table></div>";

    return html;
}

// Strict UTC date-only parsing keeps ordering and day counts independent of DST.
function submissionTimestamp(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
    const timestamp = Date.parse(value + "T00:00:00Z");
    if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 10) !== value) return null;
    return timestamp;
}

function getSubmissionAgeDays(date, today = getToday()) {
    const submitted = submissionTimestamp(date);
    const now = submissionTimestamp(today);
    if (submitted === null || now === null) return null;
    return Math.max(0, Math.floor((now - submitted) / 86400000));
}

function filterQueueRequests(requests, filter) {
    if (filter === "unassessed") {
        return requests.filter(request =>
            ["submitted", "in_review"].includes(request.status) && calculateScore(request.a) === null);
    }
    return requests.filter(request => !filter || request.status === filter);
}

function sortQueueEntries(entries, order) {
    function oldest(a, b) {
        const left = submissionTimestamp(a.request.date) ?? Infinity;
        const right = submissionTimestamp(b.request.date) ?? Infinity;
        if (left !== right) return left < right ? -1 : 1;
        return a.request.id - b.request.id;
    }
    return entries.slice().sort((a, b) => order === "oldest"
        ? oldest(a, b)
        : Number(b.priority) - Number(a.priority) || (b.score ?? 0) - (a.score ?? 0) || oldest(a, b));
}
