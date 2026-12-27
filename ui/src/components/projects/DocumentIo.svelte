<script>
    import { tick } from "svelte";

    export let project;

    const { demo } = project;

    let notes = demo.notes.map((note, i) => ({ ...note, n: i + 1 }));
    let nextNumber = notes.length + 1;
    let annotating = true;
    let selected = null;
    let target = null;
    let text = "";
    let input;

    $: targetLabel = demo.site.elements.find((element) => element.key === target)?.label;

    function select(n) {
        selected = selected === n ? null : n;
        target = null;
    }

    async function startNote(key) {
        target = key;
        selected = null;
        await tick();
        input.focus({ preventScroll: true });
    }

    function closeForm() {
        target = null;
        text = "";
    }

    function save() {
        if (!text.trim()) return;
        notes = [
            ...notes,
            { n: nextNumber, on: target, title: text.trim(), body: demo.newNote, mine: true },
        ];
        selected = nextNumber++;
        closeForm();
    }

    function remove(n) {
        notes = notes.filter((note) => note.n !== n);
    }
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

    <div class="app">
        <!-- A stand-in website to annotate, kept grey so the notes stand out. -->
        <div class="backdrop">
            <div class="site">
                <p class="address">{demo.site.address}</p>
                <div class="content">
                    {#each demo.site.elements as { key, label, text }}
                        {@const pinned = notes.filter((note) => note.on === key)}
                        <div
                            class="pin"
                            class:has-note={pinned.length}
                            class:active={target === key ||
                                pinned.some((note) => note.n === selected)}
                        >
                            <p class={key}>{text}</p>
                            {#if annotating}
                                <button
                                    class="cover"
                                    aria-label="Pin a note to the {label.toLowerCase()}"
                                    on:click={() => startNote(key)}
                                ></button>
                            {/if}
                            <div class="badges">
                                {#each pinned as { n }}
                                    <button
                                        class="badge"
                                        class:active={n === selected}
                                        aria-label="Note {n}"
                                        on:click={() => select(n)}>{n}</button
                                    >
                                {/each}
                            </div>
                        </div>
                    {/each}
                </div>
            </div>
        </div>

        <!-- Modelled on the real companion panel. -->
        <div class="panel">
            <p class="logo">document.io</p>
            <h3>{demo.title}</h3>
            <div class="toolbar">
                <div class="modes">
                    <button
                        aria-pressed={!annotating}
                        on:click={() => {
                            annotating = false;
                            closeForm();
                        }}>Read</button
                    >
                    <button aria-pressed={annotating} on:click={() => (annotating = true)}
                        >Annotate</button
                    >
                </div>
                <span class="count">{notes.length} {notes.length === 1 ? "note" : "notes"}</span>
            </div>

            {#if target}
                <form on:submit|preventDefault={save}>
                    <code>{targetLabel}</code>
                    <input
                        type="text"
                        maxlength="80"
                        autocomplete="off"
                        aria-label="Your note"
                        placeholder={demo.placeholder}
                        bind:this={input}
                        bind:value={text}
                        on:keydown={(event) => event.key === "Escape" && closeForm()}
                    />
                    <div class="actions">
                        <button type="button" on:click={closeForm}>Cancel</button>
                        <button class="save">Save</button>
                    </div>
                </form>
            {:else if annotating}
                <p class="tip"><b>{demo.tipBold}</b> {demo.tip}</p>
            {/if}

            <ul>
                {#each notes as note (note.n)}
                    {@const isOpen = note.n === selected}
                    <li class:open={isOpen}>
                        <button class="note" aria-expanded={isOpen} on:click={() => select(note.n)}>
                            <span class="number">{note.n}</span>
                            <b>{note.title}</b>
                            <svg
                                width="14"
                                height="14"
                                viewBox="0 0 14 14"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.5"
                                aria-hidden="true"><path d="M5 2.5 9.5 7 5 11.5" /></svg
                            >
                            {#if !isOpen}
                                <span class="snippet">{note.reply ? "1 reply" : note.body}</span>
                            {/if}
                        </button>
                        {#if isOpen}
                            <div class="body">
                                {#if note.body}<p>{note.body}</p>{/if}
                                {#if note.reply}
                                    <p class="reply"><b>{note.reply.by}</b>{note.reply.text}</p>
                                {/if}
                                {#if note.mine}
                                    <button on:click={() => remove(note.n)}>Delete</button>
                                {/if}
                            </div>
                        {/if}
                    </li>
                {/each}
            </ul>
        </div>
    </div>
</div>

<style>
    .layout {
        --accent: #dd6234;
        --accent-text: #c4571f;
        --on-accent: #fff;
        --tint: #fbf1ec;
        --soft: #f3f4f6;
        display: grid;
        grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
        min-height: 29.375rem;
    }

    .app {
        display: grid;
        grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
        font-family: "Instrument Sans", system-ui, sans-serif;
    }

    /* The website being annotated */
    .backdrop {
        padding: 1.5rem 1.25rem;
        border-right: 1px solid var(--line);
        background: var(--soft);
    }

    .site {
        border: 1px solid var(--line);
        border-radius: 0.625rem;
        background: var(--bg);
    }

    .address {
        padding: 0.5625rem 0.875rem;
        border-bottom: 1px solid var(--line);
        font-size: 0.8125rem;
    }

    .content {
        display: grid;
        gap: 2.125rem;
        justify-items: start;
        padding: 2.25rem 1.875rem 2.5rem;
    }

    .heading {
        font-size: 1.125rem;
        font-weight: 500;
    }

    .button {
        padding: 0.5rem 1rem;
        border: 1px solid var(--line);
        border-radius: 0.375rem;
        background: var(--soft);
    }

    .pin {
        position: relative;
        border-radius: 3px;
        outline: 1.5px solid transparent;
        outline-offset: 0.5625rem;
        transition: outline-color 0.2s;
    }

    .pin.has-note {
        outline-color: color-mix(in srgb, var(--accent) 30%, transparent);
    }

    .pin.active,
    .pin:has(.cover:hover),
    .pin:has(.cover:focus-visible) {
        outline-color: var(--accent);
    }

    .cover {
        position: absolute;
        inset: -0.5625rem;
    }

    .cover:focus-visible {
        outline: none;
    }

    .badges {
        position: absolute;
        left: -1.25rem;
        top: -1.25rem;
        display: flex;
        gap: 2px;
    }

    .badge {
        display: grid;
        place-items: center;
        width: 1.375rem;
        height: 1.375rem;
        border: 1.5px solid var(--accent);
        border-radius: 50%;
        background: var(--bg);
        color: var(--accent-text);
        font: 600 0.8125rem/1 "Instrument Sans", system-ui, sans-serif;
        box-shadow: 0 1px 3px #14171f29;
    }

    .badge.active,
    .open .number {
        background: var(--accent-text);
        border-color: var(--accent-text);
        color: var(--on-accent);
    }

    /* The companion panel */
    .panel {
        padding: 1.5rem 1.25rem;
    }

    .logo {
        display: flex;
        align-items: center;
        gap: 0.5625rem;
        font:
            0.8125rem "JetBrains Mono",
            monospace;
    }

    .logo::before {
        content: "";
        width: 0.5rem;
        height: 0.5rem;
        border-radius: 2px;
        background: var(--accent);
        transform: rotate(45deg);
    }

    .panel h3 {
        margin: 0.625rem 0 0.875rem;
        font-size: 1.0625rem;
        font-weight: 600;
        color: var(--ink);
    }

    b {
        font-weight: 600;
        color: var(--ink);
    }

    .toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.875rem;
    }

    .modes {
        display: flex;
        padding: 3px;
        border-radius: 0.625rem;
        background: var(--soft);
    }

    .modes button {
        height: 2.125rem;
        padding: 0 0.875rem;
        border-radius: 0.4375rem;
        font-size: 0.8125rem;
        font-weight: 600;
    }

    .modes [aria-pressed="true"] {
        background: #fff;
        color: var(--ink);
        box-shadow: 0 1px 2px #14171f1f;
    }

    .count {
        font-size: 0.8125rem;
        font-weight: 600;
        color: var(--ink);
    }

    .tip {
        margin-bottom: 0.5rem;
        padding: 0.6875rem 0.8125rem;
        border-radius: 0.75rem;
        background: var(--soft);
        font-size: 0.8125rem;
    }

    form {
        margin: 0.5rem 0;
        padding: 0.75rem;
        border: 1px solid var(--line);
        border-radius: 0.8125rem;
        box-shadow: 0 3px 0.875rem #14171f0f;
    }

    code {
        display: block;
        padding: 0.375rem 0.625rem;
        border-radius: 0.5rem;
        background: var(--tint);
        color: var(--accent-text);
        font:
            0.8125rem "JetBrains Mono",
            monospace;
    }

    form input {
        width: 100%;
        padding: 0.75rem 2px 0.5rem;
        border: 0;
        border-bottom: 1.5px solid var(--line);
        border-radius: 0;
        background: none;
        color: var(--ink);
        font-size: 1rem;
        font-weight: 600;
    }

    form input:focus {
        outline: none;
        box-shadow: none;
        border-color: var(--accent);
    }

    form input::placeholder {
        color: var(--mute);
        font-weight: 400;
    }

    .actions {
        display: flex;
        justify-content: flex-end;
        gap: 1rem;
        margin-top: 0.75rem;
        font-weight: 600;
    }

    .save {
        height: 2.25rem;
        padding: 0 1.125rem;
        border-radius: 0.6875rem;
        background: var(--accent-text);
        color: var(--on-accent);
    }

    li {
        border: 1px solid transparent;
        border-radius: 0.8125rem;
    }

    li.open {
        border-color: var(--line);
        box-shadow: 0 3px 0.875rem #14171f0f;
    }

    .note {
        display: grid;
        grid-template-columns: 1.5rem minmax(0, 1fr) 0.875rem;
        gap: 3px 0.75rem;
        align-items: center;
        width: 100%;
        padding: 0.75rem;
        text-align: left;
    }

    .note b {
        overflow-wrap: anywhere;
    }

    .number {
        display: grid;
        place-items: center;
        width: 1.5rem;
        height: 1.5rem;
        border: 1.5px solid color-mix(in srgb, var(--accent) 50%, transparent);
        border-radius: 50%;
        color: var(--accent-text);
        font-size: 0.8125rem;
        font-weight: 600;
    }

    .snippet {
        grid-column: 2;
        overflow: hidden;
        font-size: 0.8125rem;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    svg {
        width: 0.875rem;
        height: 0.875rem;
        transition: transform 0.2s;
    }

    .open svg {
        transform: rotate(90deg);
    }

    .body {
        display: grid;
        gap: 0.5rem;
        justify-items: start;
        padding: 0 0.75rem 0.875rem 3rem;
    }

    .reply {
        padding-left: 0.75rem;
        border-left: 1px solid var(--line);
    }

    .reply b {
        display: block;
        font-size: 0.8125rem;
    }

    .body button {
        min-height: 1.75rem;
        font-size: 0.8125rem;
    }

    .body button:hover {
        color: var(--ink);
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
