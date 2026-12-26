<script>
    export let project;

    const { demo } = project;
    const base = demo.scenarios[0];
    // One colour per scenario, as in the real app.
    const colors = ["light-dark(#30497d, #a9b6d0)", "#f2842f", "#0d9488"];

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

<div class="frame layout">
    <div class="story">
        <dl><dt>Why</dt><dd>{project.why}</dd></dl>
        <dl><dt>What</dt><dd>{project.what}</dd></dl>
        <dl><dt>How</dt><dd>{project.how}</dd></dl>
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
        --accent: light-dark(#30497d, #a9b6d0);
        --soft: light-dark(#f1f5f9, #2e3238);
        --good: light-dark(#15803d, #6ee7a0);
        --good-bg: light-dark(#f0fdf4, #22352a);
        display: grid;
        grid-template-columns: minmax(0, 4fr) minmax(0, 7fr);
        min-height: 470px;
    }

    .app {
        display: flex;
        flex-direction: column;
        gap: 18px;
        padding: 26px 28px 22px;
        font-family: Inter, system-ui, sans-serif;
    }

    .top {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
    }

    h3 {
        font-size: 17px;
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
        gap: 8px;
        height: 36px;
        padding: 0 12px;
        border-radius: 2px;
        font-weight: 500;
    }

    .scenarios button::before {
        content: "";
        width: 9px;
        height: 9px;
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
        gap: 12px;
        font-size: 13px;
    }

    .stats > div {
        padding: 12px 14px;
        border: 1px solid var(--line);
        border-radius: 2px;
    }

    .stats p {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 0 7px;
        min-height: 34px;
    }

    .stats b {
        font-size: 21px;
        font-weight: 700;
        color: var(--ink);
    }

    .change {
        padding: 1px 6px;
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
        grid-template-columns: 148px minmax(0, 1fr) 62px;
        align-items: center;
        height: 40px;
    }

    .row + .row {
        border-top: 1px solid var(--line);
    }

    .name {
        padding-left: 12px;
        font-weight: 500;
        white-space: nowrap;
        color: var(--ink);
    }

    .date {
        padding-right: 12px;
        font-size: 13px;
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
        top: 10px;
        padding-left: 6px;
        font-size: 13px;
    }

    .planned {
        position: absolute;
        top: 19px;
        border-top: 2px dashed var(--accent);
        opacity: 0.55;
    }

    .bar {
        position: absolute;
        top: 18px;
        height: 4px;
        background: var(--bar);
        transition:
            width 0.6s cubic-bezier(0.2, 0.8, 0.2, 1),
            background-color 0.3s;
    }

    .bar::before,
    .bar::after {
        content: "";
        position: absolute;
        top: -3px;
        width: 2px;
        height: 10px;
        background: inherit;
    }

    .bar::after {
        right: 0;
    }

    .message {
        font-size: 13px;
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
