<script>
    import { onMount } from "svelte";
    import { impact } from "../content/work.json";
    import SectionHeading from "./SectionHeading.svelte";

    let open = impact.results.map(() => false);
    // Each line starts at the old value and shrinks to what's left once it's on screen.
    let shrunk = impact.results.map(() => true);
    let lines = [];

    onMount(() => {
        if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        shrunk = shrunk.map(() => false);
        const observer = new IntersectionObserver(
            (entries) => {
                for (const { isIntersecting, target } of entries) {
                    if (!isIntersecting) continue;
                    shrunk[lines.indexOf(target)] = true;
                    observer.unobserve(target);
                }
            },
            { rootMargin: "0px 0px -15% 0px" },
        );
        lines.forEach((line) => observer.observe(line));
        return () => observer.disconnect();
    });
</script>

<section id="impact" class="showcase h-fit lg:mb-20">
    <SectionHeading kicker={impact.kicker} title={impact.title} />

    <div class="frame results">
        {#each impact.results as result, i}
            <article>
                <h2>{result.value}</h2>
                <p>{result.label}</p>
                <p class="before">{result.before}</p>
                <div class="line" bind:this={lines[i]}>
                    <i style:width={shrunk[i] ? `max(${result.percentLeft}%, 5px)` : "100%"}></i>
                </div>
                <button
                    aria-expanded={open[i]}
                    aria-controls="impact-story-{i}"
                    on:click={() => (open[i] = !open[i])}>{impact.storyLabel}</button
                >
                <dl id="impact-story-{i}" hidden={!open[i]}>
                    <div><dt>Why</dt><dd>{result.why}</dd></div>
                    <div><dt>What</dt><dd>{result.what}</dd></div>
                    <div><dt>How</dt><dd>{result.how}</dd></div>
                </dl>
            </article>
        {/each}
    </div>
</section>

<style>
    .results {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        margin-top: 48px;
    }

    /* style.css sizes every <article> for the old toolset cards. */
    article {
        display: grid;
        grid-template-columns: 1fr auto;
        align-content: start;
        align-items: baseline;
        column-gap: 16px;
        width: auto;
        font-size: 16px;
        padding: 26px 32px 10px;
    }

    article:nth-child(even) {
        border-left: 1px solid var(--line);
    }

    article:nth-child(n + 3) {
        border-top: 1px solid var(--line);
    }

    h2 {
        grid-column: 1;
        font-size: 32px;
        line-height: 1.2;
        font-weight: 600;
        letter-spacing: -0.02em;
        color: var(--ink);
    }

    h2 + p {
        grid-column: 1;
        grid-row: 2;
    }

    .line,
    dl {
        grid-column: 1 / -1;
    }

    .line {
        height: 2px;
        border-radius: 2px;
        background: var(--line);
        margin: 14px 0 0;
    }

    .line i {
        display: block;
        position: relative;
        top: -1px;
        height: 4px;
        border-radius: 4px;
        background: var(--accent);
        transition: width 1.4s cubic-bezier(0.2, 0.8, 0.2, 1);
    }

    .before {
        grid-column: 2;
        grid-row: 2;
        font-size: 14px;
    }

    button {
        justify-self: start;
        min-height: 44px;
        margin-top: 4px;
        font-size: 14px;
        color: var(--ink);
    }

    button:hover {
        color: var(--accent);
    }

    button::after {
        content: "+";
        display: inline-block;
        margin-left: 8px;
        font-weight: 300;
        transition: transform 0.3s;
    }

    button[aria-expanded="true"]::after {
        transform: rotate(45deg);
    }

    dl {
        display: grid;
        gap: 14px;
        padding: 6px 0 8px;
        font-size: 15px;
    }

    dl[hidden] {
        display: none;
    }

    /* Too narrow for it to sit beside the label, so it sits beside the number. */
    @media (max-width: 1023px) {
        h2 + p {
            grid-column: 1 / -1;
        }

        .before {
            grid-row: 1;
        }
    }

    @media (max-width: 900px) {
        .results {
            grid-template-columns: minmax(0, 1fr);
            margin-top: 32px;
        }

        article {
            padding: 22px 28px 8px;
        }

        h2 {
            font-size: 28px;
        }

        article:nth-child(even) {
            border-left: 0;
        }

        article:nth-child(n + 2) {
            border-top: 1px solid var(--line);
        }
    }
</style>
