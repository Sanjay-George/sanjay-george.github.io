<script>
    export let project;

    const { demo } = project;
    const base = demo.scenarios[0];
    // One colour per scenario, as in the real app.
    const colors = ["#30497d", "#f2842f", "#0d9488"];

    const DAY = 24 * 60 * 60 * 1000;
    const start = Math.min(...demo.rows.map((row) => Date.parse(row.start)));
    // A few days after the last finish, so its bar doesn't touch the edge.
    const end = Math.max(...demo.scenarios.flatMap((s) => s.finish.map(Date.parse))) + 5 * DAY;
    const position = (date) => ((Date.parse(date) - start) / (end - start)) * 100;

    const format = (date, options) =>
        new Date(date).toLocaleDateString("en-US", { ...options, timeZone: "UTC" });
    const shortDate = (date) => format(date, { month: "short", day: "numeric" });
    const month = (date) => format(date, { month: "short" });
    const lastFinish = (scenario) => shortDate([...scenario.finish].sort().at(-1));

    const months = [];
    for (let d = new Date(start); ; ) {
        d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1));
        if (d.getTime() >= end) break;
        months.push(d.toISOString().slice(0, 10));
    }

    let current = 0;
    $: scenario = demo.scenarios[current];
    $: done = lastFinish(scenario);
</script>

<div class="layout">
    <div class="story">
        <div>
            <h3>{project.name}</h3>
            {#each project.overview as sentence}
                <p class="overview">{sentence}</p>
            {/each}
        </div>
        <dl><dt>Why</dt><dd>{project.why}</dd></dl>
        <p class="story-foot">
            <span>{project.hint}</span>
            <a href={project.github} target="_blank" rel="noreferrer">GitHub</a>
        </p>
    </div>

    <!-- Modelled on the real Schedule screen. -->
    <div class="app" style:--bar={colors[current]}>
        <div class="top">
            <h3>{demo.title}</h3>
            <div class="scenarios">
                {#each demo.scenarios as { name }, i}
                    <button
                        style:--swatch={colors[i]}
                        aria-pressed={i === current}
                        on:click={() => (current = i)}>{name}</button
                    >
                {/each}
            </div>
        </div>

        <div class="stats" aria-live="polite">
            <div>
                <span>{demo.doneLabel}</span>
                <p>
                    {#if done !== lastFinish(base)}<span>{lastFinish(base)} →</span>{/if}
                    <b>{done}</b>
                    {#if scenario.change}
                        <span class="change" class:better={scenario.better}>{scenario.change}</span>
                    {/if}
                </p>
            </div>
            <div>
                <span>{demo.busyLabel}</span>
                <p>
                    {#if scenario.busy !== base.busy}<span>{base.busy} →</span>{/if}
                    <b>{scenario.busy}</b>
                    <span>{demo.busyTeam}</span>
                </p>
            </div>
        </div>

        <div class="timeline">
            <div class="row months" aria-hidden="true">
                <span class="name"></span>
                <span class="track">
                    <span class="month" style:left="0">{month(start)}</span>
                    {#each months as date}
                        <i class="grid-line" style:left="{position(date)}%"></i>
                        <span class="month" style:left="{position(date)}%">{month(date)}</span>
                    {/each}
                </span>
                <span class="date">Done</span>
            </div>
            {#each demo.rows as row, i}
                {@const left = position(row.start)}
                <div class="row">
                    <span class="name">{row.name}</span>
                    <span class="track">
                        {#each months as date}
                            <i class="grid-line" style:left="{position(date)}%"></i>
                        {/each}
                        <i
                            class="planned"
                            style:left="{left}%"
                            style:width="{position(base.finish[i]) - left}%"
                        ></i>
                        <i
                            class="bar"
                            style:left="{left}%"
                            style:width="{position(scenario.finish[i]) - left}%"
                        ></i>
                    </span>
                    <span class="date">{shortDate(scenario.finish[i])}</span>
                </div>
            {/each}
        </div>

        <p class="message">{scenario.message}</p>
    </div>
</div>

<style>
    .layout {
        --accent: #30497d;
        --soft: #f1f5f9;
        --good: #15803d;
        --good-bg: #f0fdf4;
        display: grid;
        grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
        min-height: 29.375rem;
    }

    .app {
        display: flex;
        flex-direction: column;
        gap: 1.125rem;
        padding: 1.625rem 1.75rem 1.375rem;
        font-family: Inter, system-ui, sans-serif;
    }

    .top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
    }

    .top h3 {
        font-size: 1.0625rem;
        font-weight: 700;
        color: var(--ink);
    }

    .scenarios {
        display: flex;
        padding: 2px;
        border: 1px solid var(--line);
        border-radius: 2px;
        background: var(--soft);
    }

    .scenarios button {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        height: 2.25rem;
        padding: 0 0.75rem;
        border-radius: 2px;
        font-weight: 500;
    }

    .scenarios button::before {
        content: "";
        width: 0.5625rem;
        height: 0.5625rem;
        background: var(--swatch);
    }

    .scenarios [aria-pressed="true"] {
        background: var(--bg);
        color: var(--ink);
        box-shadow: 0 1px 2px #0002;
    }

    .stats {
        display: grid;
        grid-template-columns: 3fr 2fr;
        gap: 0.75rem;
        font-size: 0.8125rem;
    }

    .stats > div {
        padding: 0.75rem 0.875rem;
        border: 1px solid var(--line);
        border-radius: 2px;
    }

    .stats p {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 0 0.4375rem;
        min-height: 2.125rem;
    }

    .stats b {
        font-size: 1.3125rem;
        font-weight: 700;
        color: var(--ink);
    }

    .change {
        padding: 1px 0.375rem;
        border-radius: 2px;
        background: var(--soft);
        font-weight: 600;
        white-space: nowrap;
    }

    .change.better {
        background: var(--good-bg);
        color: var(--good);
    }

    .timeline {
        border: 1px solid var(--line);
        border-radius: 2px;
    }

    .row {
        display: grid;
        grid-template-columns: 9.25rem minmax(0, 1fr) 3.875rem;
        align-items: center;
        height: 2.5rem;
    }

    .row + .row {
        border-top: 1px solid var(--line);
    }

    .name {
        padding-left: 0.75rem;
        font-weight: 500;
        white-space: nowrap;
        color: var(--ink);
    }

    .date {
        padding-right: 0.75rem;
        font-size: 0.8125rem;
        text-align: right;
    }

    .track {
        position: relative;
        height: 100%;
        border-left: 1px solid var(--line);
    }

    .grid-line {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 1px;
        background: var(--line);
    }

    .month {
        position: absolute;
        top: 0.625rem;
        padding-left: 0.375rem;
        font-size: 0.8125rem;
    }

    .planned {
        position: absolute;
        top: 1.1875rem;
        border-top: 0.125rem dashed var(--accent);
        opacity: 0.55;
    }

    .bar {
        position: absolute;
        top: 1.125rem;
        height: 0.25rem;
        background: var(--bar);
        transition:
            width 0.6s cubic-bezier(0.2, 0.8, 0.2, 1),
            background-color 0.3s;
    }

    .bar::before,
    .bar::after {
        content: "";
        position: absolute;
        top: -0.1875rem;
        width: 0.125rem;
        height: 0.625rem;
        background: inherit;
    }

    .bar::after {
        right: 0;
    }

    .message {
        font-size: 0.8125rem;
    }

    @media (max-width: 900px) {
        .layout {
            grid-template-columns: minmax(0, 1fr);
            min-height: 0;
        }

        .app {
            display: none;
        }
    }
</style>
