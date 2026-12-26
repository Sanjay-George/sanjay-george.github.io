<script>
    import { onMount } from "svelte";

    export let results;

    let open = results.map(() => false);
    // On screen, the old value is crossed out and the new one appears.
    let shown = results.map(() => true);
    let rows = [];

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
        <li class:shown={shown[i]} class:open={open[i]} bind:this={rows[i]}>
            <button aria-expanded={open[i]} on:click={() => (open[i] = !open[i])}>
                <span class="change"><s>{result.before}</s> <b>{result.value}</b></span>
                <span class="label">{result.label}</span>
            </button>
            <dl hidden={!open[i]}>
                <div><dt>Why</dt><dd>{result.why}</dd></div>
                <div><dt>What</dt><dd>{result.what}</dd></div>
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

    /* A small dot on the timeline itself, which runs 16px to the left. */
    li::before {
        content: "";
        position: absolute;
        left: -21px;
        top: 17px;
        width: 9px;
        height: 9px;
        border: 2px solid var(--accent);
        border-radius: 50%;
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
        min-height: 44px;
        padding: 8px 0;
        text-align: left;
    }

    .change {
        white-space: nowrap;
    }

    s {
        font-size: 14px;
        text-decoration: none;
        background: linear-gradient(currentColor, currentColor) no-repeat 0 55% / 0 1px;
        transition: background-size 0.6s 0.2s;
    }

    .shown s {
        background-size: 100% 1px;
    }

    b {
        display: inline-block;
        margin-left: 8px;
        font-size: 20px;
        line-height: 28px;
        font-weight: 600;
        color: var(--accent);
        opacity: 0;
        transform: translateX(-8px);
        transition:
            opacity 0.5s 0.6s,
            transform 0.5s 0.6s;
    }

    .shown b {
        opacity: 1;
        transform: none;
    }

    .label::after {
        content: "+";
        display: inline-block;
        margin-left: 10px;
        font-weight: 300;
        transition: transform 0.3s;
    }

    .open .label::after {
        transform: rotate(45deg);
    }

    button:hover .label,
    .open .label {
        color: var(--ink);
    }

    dl {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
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
</style>
