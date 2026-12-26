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

    <div class="app">
        <!-- A made-up website to annotate. -->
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
        --accent: light-dark(#dd6234, #ee8a60);
        --accent-text: light-dark(#c4571f, #ee8a60);
        --on-accent: light-dark(#fff, #242424);
        --tint: light-dark(#fbf1ec, #37291f);
        --soft: light-dark(#f3f4f6, #303236);
        display: grid;
        grid-template-columns: minmax(0, 4fr) minmax(0, 8fr);
        min-height: 470px;
    }

    .app {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        font-family: "Instrument Sans", system-ui, sans-serif;
    }

    /* The website being annotated */
    .backdrop {
        padding: 24px 20px;
        border-right: 1px solid var(--line);
        background: var(--soft);
    }

    .site {
        border: 1px solid var(--line);
        border-radius: 10px;
        background: var(--bg);
    }

    .address {
        padding: 9px 14px;
        border-bottom: 1px solid var(--line);
        font-size: 13px;
    }

    .content {
        display: grid;
        gap: 34px;
        justify-items: start;
        padding: 36px 30px 40px;
    }

    .heading {
        font: 600 25px/1.2 Georgia, serif;
        color: var(--ink);
    }

    .button {
        padding: 9px 16px;
        border-radius: 6px;
        background: var(--ink);
        color: var(--bg);
        font-weight: 600;
    }

    .pin {
        position: relative;
        border-radius: 3px;
        outline: 1.5px solid transparent;
        outline-offset: 9px;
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
        inset: -9px;
    }

    .cover:focus-visible {
        outline: none;
    }

    .badges {
        position: absolute;
        left: -20px;
        top: -20px;
        display: flex;
        gap: 2px;
    }

    .badge {
        display: grid;
        place-items: center;
        width: 22px;
        height: 22px;
        border: 1.5px solid var(--accent);
        border-radius: 50%;
        background: var(--bg);
        color: var(--accent-text);
        font: 600 13px/1 "Instrument Sans", system-ui, sans-serif;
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
        padding: 24px 20px;
    }

    .logo {
        display: flex;
        align-items: center;
        gap: 9px;
        font:
            13px "JetBrains Mono",
            monospace;
    }

    .logo::before {
        content: "";
        width: 8px;
        height: 8px;
        border-radius: 2px;
        background: var(--accent);
        transform: rotate(45deg);
    }

    h3 {
        margin: 10px 0 14px;
        font-size: 17px;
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
        margin-bottom: 14px;
    }

    .modes {
        display: flex;
        padding: 3px;
        border-radius: 10px;
        background: var(--soft);
    }

    .modes button {
        height: 34px;
        padding: 0 14px;
        border-radius: 7px;
        font-size: 13px;
        font-weight: 600;
    }

    .modes [aria-pressed="true"] {
        background: light-dark(#fff, #484b50);
        color: var(--ink);
        box-shadow: 0 1px 2px #14171f1f;
    }

    .count {
        font-size: 13px;
        font-weight: 600;
        color: var(--ink);
    }

    .tip {
        margin-bottom: 8px;
        padding: 11px 13px;
        border-radius: 12px;
        background: var(--tint);
        font-size: 13px;
    }

    .tip b {
        color: var(--accent-text);
    }

    form {
        margin: 8px 0;
        padding: 12px;
        border: 1px solid var(--line);
        border-radius: 13px;
        box-shadow: 0 3px 14px #14171f0f;
    }

    code {
        display: block;
        padding: 6px 10px;
        border-radius: 8px;
        background: var(--tint);
        color: var(--accent-text);
        font:
            13px "JetBrains Mono",
            monospace;
    }

    form input {
        width: 100%;
        padding: 12px 2px 8px;
        border: 0;
        border-bottom: 1.5px solid var(--line);
        border-radius: 0;
        background: none;
        color: var(--ink);
        font-size: 16px;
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
        gap: 16px;
        margin-top: 12px;
        font-weight: 600;
    }

    .save {
        height: 36px;
        padding: 0 18px;
        border-radius: 11px;
        background: var(--accent-text);
        color: var(--on-accent);
    }

    li {
        border: 1px solid transparent;
        border-radius: 13px;
    }

    li.open {
        border-color: var(--line);
        box-shadow: 0 3px 14px #14171f0f;
    }

    .note {
        display: grid;
        grid-template-columns: 24px minmax(0, 1fr) 14px;
        gap: 3px 12px;
        align-items: center;
        width: 100%;
        padding: 12px;
        text-align: left;
    }

    .note b {
        overflow-wrap: anywhere;
    }

    .number {
        display: grid;
        place-items: center;
        width: 24px;
        height: 24px;
        border: 1.5px solid color-mix(in srgb, var(--accent) 50%, transparent);
        border-radius: 50%;
        color: var(--accent-text);
        font-size: 13px;
        font-weight: 600;
    }

    .snippet {
        grid-column: 2;
        overflow: hidden;
        font-size: 13px;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    svg {
        transition: transform 0.2s;
    }

    .open svg {
        transform: rotate(90deg);
    }

    .body {
        display: grid;
        gap: 8px;
        justify-items: start;
        padding: 0 12px 14px 48px;
    }

    .reply {
        padding-left: 12px;
        border-left: 1px solid var(--line);
    }

    .reply b {
        display: block;
        font-size: 13px;
    }

    .body button {
        min-height: 28px;
        font-size: 13px;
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
