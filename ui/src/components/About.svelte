<script>
    import { impact } from "../content/work.json";
    import { holdInPlace } from "../lib/holdInPlace.js";
    import Results, { open } from "./Results.svelte";

    // Oldest first, as the timeline runs from left to right.
    const about = [
        {
            year: "2018",
            short: "Developer",
            title: "Software Development Engineer",
            place: "CarTrade Tech",
            description:
                "Refactored business-critical lead flow and its tracking. Raised search traffic and ad revenue by improving Core Web Vitals and ad rendering.",
            results: impact.developmentEngineer,
        },
        {
            year: "2021",
            short: "Team Lead",
            title: "Team Lead",
            place: "CarTrade Tech",
            description:
                "Led team of 8 at BikeWale (1M+ daily users). Scoped its move to a shared lead microservice, delivered with no major defects.",
            results: impact.teamLead,
        },
        {
            year: "2022",
            short: "MSc",
            title: "MSc Applied Computer Science",
            place: "Hochschule Fulda",
            description:
                "Focused on AI, cloud computing, data engineering, and distributed systems.",
            results: impact.masters,
        },
        {
            year: "2023",
            short: "Werkstudent",
            title: "Software Engineer (Werkstudent / Intern)",
            place: "newboxes GmbH",
            description:
                "Automated key container logistics operations, integrating live ETAs and deviation alerts for a fleet of 160-200 trucks.",
            results: impact.workingStudent,
        },
        {
            year: "2025",
            short: "Tech Lead",
            title: "Tech Lead / Senior Software Engineer",
            place: "newboxes / master.ing GmbH",
            description:
                "Set direction for multi-tenant platform. Improved existing tools and delivery reliability, and drove hiring and onboarding.",
            results: impact.techLead,
        },
    ];
    let current = about.length - 1;
    let timeline;

    function select(i) {
        holdInPlace(timeline, () => {
            current = i;
            $open = null; // An open result would keep its height, even in a hidden role.
        });
    }

    function onKeydown(event) {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!step) return;
        select((current + step + about.length) % about.length);
        document.getElementById(`role-${current}`).focus();
    }
</script>

<section id="about">
    <p class="section__text__p1 mb-1">
        <span
            class="font-medium text-accent">A glimpse at my</span
        >
    </p>
    <h1
        class="title sm:mb-7 mt-0 text-3xl font-extrabold
        md:text-5xl lg:text-6xl text-slate-500"
    >
        Career Highlights
    </h1>

    <div class="showcase career">
        <div class="intro my-6 sm:my-12 text-xl text-slate-500">
            Software engineer with 7+ years of experience. I build simple, robust
            systems and foundations other developers build on.
        </div>

        <div class="timeline" role="tablist" aria-label="Career" bind:this={timeline}>
            {#each about as item, i}
                <button
                    role="tab"
                    id="role-{i}"
                    aria-controls="role-panel-{i}"
                    aria-selected={current === i}
                    tabindex={current === i ? 0 : -1}
                    on:click={() => select(i)}
                    on:keydown={onKeydown}
                >
                    <span>{item.year}</span>
                    <span class="dot"></span>
                    <span class="max-sm:sr-only">{item.short}</span>
                </button>
            {/each}
        </div>

        <div class="roles">
            {#each about as item, i}
                <div
                    class="role"
                    class:current={current === i}
                    role="tabpanel"
                    id="role-panel-{i}"
                    aria-labelledby="role-{i}"
                >
                    <div>
                        <h3 class="text-xl font-semibold text-slate-900">{item.title}</h3>
                        <p>{item.place}</p>
                        <p class="description">{item.description}</p>
                    </div>
                    <Results results={item.results} />
                </div>
            {/each}
        </div>
    </div>
</section>

<style>
    .career {
        max-width: 64rem;
        margin: 0 auto;
    }

    .timeline {
        position: relative;
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        font-size: 0.9375rem;
        line-height: 1.75rem;
    }

    /* The line, at the height of the dots. */
    .timeline::before {
        content: "";
        position: absolute;
        left: 0;
        right: 0;
        top: 2.5625rem;
        height: 1px;
        background: #cbd5e1;
    }

    .timeline button {
        display: grid;
        justify-items: center;
        align-content: start;
    }

    .dot {
        position: relative;
        width: 0.8125rem;
        height: 0.8125rem;
        margin: 0.4375rem 0;
        border-radius: 50%;
        background: #cbd5e1;
        box-shadow: 0 0 0 0.25rem var(--bg);
        transition:
            background 0.2s,
            transform 0.2s;
    }

    .timeline button:hover {
        color: var(--ink);
    }

    .timeline button[aria-selected="true"] {
        font-weight: 600;
        color: var(--ink);
    }

    .timeline button[aria-selected="true"] .dot {
        background: var(--accent);
        transform: scale(1.3);
    }

    /* All roles share one cell, so the page keeps its height when switching. */
    .roles {
        display: grid;
        margin: 2.75rem 0 1rem;
    }

    .role {
        grid-area: 1 / 1;
        display: grid;
        grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
        gap: 1rem 1.5rem;
        align-content: start;
        visibility: hidden;
        opacity: 0;
        transition: opacity 0.25s;
    }

    .role.current {
        visibility: visible;
        opacity: 1;
    }

    .role p {
        font-size: 0.9375rem;
    }

    .role .description {
        margin-top: 1rem;
        font-size: 1rem;
        color: var(--ink);
    }

    /* Room for the results in two columns, next to the role. */
    @media (min-width: 2200px) {
        .career {
            max-width: 88rem;
        }

        .intro {
            text-align: center;
        }

        .role {
            grid-template-columns: minmax(0, 4fr) minmax(0, 9fr);
            column-gap: 4rem;
        }
    }

    @media (max-width: 1100px) {
        .role {
            grid-template-columns: minmax(0, 1fr);
        }
    }
</style>
