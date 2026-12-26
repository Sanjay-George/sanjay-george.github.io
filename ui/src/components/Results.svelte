<script context="module">
    import { writable } from "svelte/store";

    // Shared by every role, so only one result is open at a time.
    const open = writable(null);
</script>

<script>
    import { onMount, tick } from "svelte";

    export let results;

    // On screen, the new value appears after the old one.
    let shown = results.map(() => true);
    let rows = [];

    // Closing a result further up moves the page, so scroll to keep the clicked one in place.
    async function toggle(i) {
        const top = rows[i].getBoundingClientRect().top;
        $open = $open === results[i] ? null : results[i];
        await tick();
        scrollBy({ top: rows[i].getBoundingClientRect().top - top, behavior: "instant" });
    }

    onMount(() => {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        shown = shown.map(() => false);
        const observer = new IntersectionObserver(
            (entries) => {
                for (const { isIntersecting, target } of entries) {
                    if (!isIntersecting) continue;
                    shown[rows.indexOf(target)] = true;
                    observer.unobserve(target);
                }
            },
            { rootMargin: "0px 0px -15% 0px" },
        );
        rows.forEach((row) => observer.observe(row));
        return () => observer.disconnect();
    });
</script>

<ul class="showcase">
    {#each results as result, i}
        <li class:shown={shown[i]} class:open={$open === result} bind:this={rows[i]}>
            <button aria-expanded={$open === result} on:click={() => toggle(i)}>
                {#if result.value}
                    <span class="label">{result.label}</span>
                    <span class="change toggle">
                        {#if result.before}
                            <span class="sr-only">from</span>
                            <span class="before">{result.before}</span>
                            <span class="to" aria-hidden="true">→</span>
                            <span class="sr-only">to</span>
                        {/if}
                        <b>{result.value}</b>
                    </span>
                {:else}
                    <!-- The non-breaking space keeps the "+" on the same line as the last word. -->
                    <span class="label toggle">{result.label}&nbsp;</span>
                {/if}
            </button>
            <dl hidden={$open !== result}>
                <div><dt>Why</dt><dd>{result.why}</dd></div>
                <div><dt>How</dt><dd>{result.how}</dd></div>
            </dl>
        </li>
    {/each}
</ul>

<style>
    ul {
        margin-top: 6px;
        font-size: 16px;
    }

    li {
        position: relative;
    }

    /* A diamond on the timeline itself, which runs 16px to the left. Roles get a circle. */
    li::before {
        content: "";
        position: absolute;
        left: -20px;
        top: 18px;
        width: 7px;
        height: 7px;
        border: 1.5px solid var(--accent);
        transform: rotate(45deg);
        background: var(--bg);
        transition: background 0.3s;
    }

    li:hover::before,
    li.open::before {
        background: var(--accent);
    }

    button {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        column-gap: 12px;
        min-height: 46px;
        padding: 8px 0;
        text-align: left;
    }

    /* As tall as the numbers, so every row lines up. */
    .label {
        line-height: 28px;
    }

    .change {
        white-space: nowrap;
    }

    .before {
        font-size: 14px;
    }

    .to {
        margin: 0 4px;
    }

    b {
        display: inline-block;
        font-size: 20px;
        line-height: 28px;
        font-weight: 600;
        color: var(--accent);
        opacity: 0;
        transform: translateX(-8px);
        transition:
            opacity 0.5s 0.2s,
            transform 0.5s 0.2s;
    }

    .shown b {
        opacity: 1;
        transform: none;
    }

    .toggle::after {
        content: "+";
        display: inline-block;
        margin-left: 10px;
        font-weight: 300;
        transition: transform 0.3s;
    }

    .open .toggle::after {
        transform: rotate(45deg);
    }

    /* An underline instead of the shared outline, which draws a box across the timeline. */
    button:focus-visible {
        outline: none;
    }

    button:focus-visible .label {
        text-decoration: underline 2px var(--accent);
        text-underline-offset: 5px;
    }

    button:hover .label,
    .open .label {
        color: var(--ink);
    }

    dl {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px 32px;
        padding: 4px 0 16px;
        font-size: 14px;
    }

    dl[hidden] {
        display: none;
    }

    @media (max-width: 900px) {
        dl {
            grid-template-columns: minmax(0, 1fr);
        }
    }

    /* The longest result is wider than the smallest phones. */
    @media (max-width: 350px) {
        .change {
            white-space: normal;
        }
    }
</style>
