<script context="module">
    import { readable, writable } from "svelte/store";

    // Shared by every role, so only one result is open at a time.
    export const open = writable(null);

    // Large screens have room for every Why and How, so there is nothing to open.
    const query = matchMedia("(min-width: 2200px)");
    const wide = readable(query.matches, (set) => {
        const update = () => set(query.matches);
        update();
        query.addEventListener("change", update);
        return () => query.removeEventListener("change", update);
    });
</script>

<script>
    import { onMount } from "svelte";
    import { holdInPlace } from "../lib/holdInPlace.js";

    export let results;

    // On screen, the new value appears after the old one.
    let shown = results.map(() => true);
    let rows = [];

    function toggle(i) {
        holdInPlace(rows[i], () => ($open = $open === results[i] ? null : results[i]));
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

<ul class="showcase" class:wide={$wide}>
    {#each results as result, i}
        <li class:shown={shown[i]} class:open={!$wide && $open === result} bind:this={rows[i]}>
            <svelte:element
                this={$wide ? "div" : "button"}
                class="headline"
                role={$wide ? undefined : "button"}
                aria-expanded={$wide ? undefined : $open === result}
                on:click={() => $wide || toggle(i)}
            >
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
            </svelte:element>
            <dl hidden={!$wide && $open !== result}>
                <div><dt>Why</dt><dd>{result.why}</dd></div>
                <div><dt>How</dt><dd>{result.how}</dd></div>
            </dl>
        </li>
    {/each}
</ul>

<style>
    ul {
        display: grid;
        gap: 0.625rem;
        align-content: start;
        padding-left: 1.25rem;
        font-size: 0.9375rem;
    }

    li {
        position: relative;
    }

    /* A diamond as the bullet. */
    li::before {
        content: "";
        position: absolute;
        left: -1.25rem;
        top: 0.9375rem;
        width: 0.4375rem;
        height: 0.4375rem;
        border: 1.5px solid var(--accent);
        transform: rotate(45deg);
        background: var(--bg);
        transition: background 0.3s;
    }

    li:hover::before,
    li.open::before {
        background: var(--accent);
    }

    .headline {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        column-gap: 0.75rem;
        min-height: 2.5rem;
        padding: 0.3125rem 0;
        text-align: left;
    }

    /* As tall as the numbers, so every row lines up. */
    .label {
        line-height: 1.75rem;
    }

    .change {
        white-space: nowrap;
    }

    .before {
        font-size: 0.875rem;
    }

    .to {
        margin: 0 0.25rem;
    }

    b {
        display: inline-block;
        font-size: 1.25rem;
        line-height: 1.75rem;
        font-weight: 600;
        color: var(--accent);
        opacity: 0;
        transform: translateX(-0.5rem);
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
        margin-left: 0.625rem;
        font-weight: 300;
        transition: transform 0.3s;
    }

    .open .toggle::after {
        transform: rotate(45deg);
    }

    button:hover .label,
    .open .label,
    .wide .label {
        color: var(--ink);
    }

    dl {
        display: grid;
        gap: 0.75rem;
        padding: 0.25rem 0 1rem;
        font-size: 0.875rem;
    }

    dl[hidden] {
        display: none;
    }

    .wide {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1.75rem 3.5rem;
    }

    /* The numbers go below the label, so they line up across columns. */
    .wide .label {
        flex-basis: 100%;
        line-height: 1.5rem;
    }

    .wide .toggle::after {
        content: none;
    }

    .wide dl {
        padding-bottom: 0;
    }

    /* The longest result is wider than the smallest phones. */
    @media (max-width: 350px) {
        .change {
            white-space: normal;
        }
    }
</style>
