<script context="module">
    import { writable } from "svelte/store";

    // Shared by every role, so only one result is open at a time.
    export const open = writable(null);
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
        padding-left: 20px;
        font-size: 15px;
    }

    li {
        position: relative;
    }

    /* A diamond as the bullet. */
    li::before {
        content: "";
        position: absolute;
        left: -20px;
        top: 15px;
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
        min-height: 40px;
        padding: 5px 0;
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

    button:hover .label,
    .open .label {
        color: var(--ink);
    }

    dl {
        display: grid;
        gap: 12px;
        padding: 4px 0 16px;
        font-size: 14px;
    }

    dl[hidden] {
        display: none;
    }

    /* The longest result is wider than the smallest phones. */
    @media (max-width: 350px) {
        .change {
            white-space: normal;
        }
    }
</style>
