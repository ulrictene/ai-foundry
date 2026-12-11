"use strict";

function renderDetailsPage() {
    const request = getRequest(state.selectedId);

    if (!request || request.by !== state.currentUser?.id) {
        return `
            <h1>Page not found</h1>
            <p>This request does not exist or is not yours.</p>
            <button class="link" data-go="mine">
                Back to my requests
            </button>
        `;
    }

    let html = `
        <p>
            <button class="link" data-go="mine">
                ← Back to my requests
            </button>
        </p>

        <h1>
            ${escapeHTML(request.title)}
            <small class="help">${getReference(request)}</small>
        </h1>

        ${state.errors?.clarification ? errorSummary() : ""}
        ${renderClarifications(request, true)}

        <section class="panel">
            <h2>Where your request is now</h2>

            <dl>
                <dt>Status</dt>
                <dd>
                    ${statusHTML(request.status)}
                    <br>
                    ${escapeHTML(STATUSES[request.status]?.[1] || "Contact the Foundry for a status update.")}
                </dd>
    `;

    if (request.dec) {
        html += `
            <dt>Decision</dt>
            <dd>${DECISIONS[request.dec.d]}</dd>

            <dt>Reason</dt>
            <dd>${escapeHTML(request.dec.reason)}</dd>

            <dt>Decision date</dt>
            <dd>${request.dec.on}</dd>
        `;
    }

    html += `
                <dt>Next step</dt>
                <dd>${escapeHTML(request.next)}</dd>
            </dl>
        </section>

        <section>
            <h2>What you submitted</h2>

            <dl>
                <dt>Submitted</dt>
                <dd>${request.date}</dd>

                <dt>Team affected</dt>
                <dd>${escapeHTML(request.team)}</dd>

                <dt>How it came about</dt>
                <dd>${SOURCES[request.src]}</dd>

                <dt>Personal data</dt>
                <dd>${YES_NO_UNSURE[request.pd]}</dd>

                <dt>Financial data</dt>
                <dd>${YES_NO_UNSURE[request.fd]}</dd>

                <dt>Description</dt>
                <dd>${escapeHTML(request.desc)}</dd>
            </dl>
        </section>
    `;

    return html;
}
