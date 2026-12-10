"use strict";

function renderQueuePage() {
    if (!hasRole(QUEUE_ROLES)) {
        return renderAccessDenied();
    }

    const filter = state.values.filter || "";

    const requests = state.requests
        .filter(request => !filter || request.status === filter)
        .map(request => {
            const score = calculateScore(request.a);

            return {
                request,
                score,
                priority: score !== null && score >= 70
            };
        });

    requests.sort((a, b) =>
        Number(b.priority) - Number(a.priority) ||
        (b.score || 0) - (a.score || 0)
    );

    let html = `
        <h1>Foundry queue</h1>

        <div>
            <label for="flt">Filter by status</label>

            <select id="flt" style="width:auto">
                <option value="">All statuses</option>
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

        <p>
            Priority review candidates are listed first.
            The score is a guide; the Digital Project Manager
            records the decision.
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
                        <th scope="col">Score out of 100</th>
                        <th scope="col">Priority</th>
                    </tr>
                </thead>

                <tbody>
    `;

    if (!requests.length) {
        html += '<tr><td colspan="7">No requests match the selected status.</td></tr>';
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

