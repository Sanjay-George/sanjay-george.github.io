<script>
    import { projects } from "../content/work.json";
    import SectionHeading from "./SectionHeading.svelte";
    import DeliveryPlanner from "./projects/DeliveryPlanner.svelte";
    import DocumentIo from "./projects/DocumentIo.svelte";

    const tabs = [
        { id: "document-io", project: projects.documentIo, component: DocumentIo },
        { id: "delivery-planner", project: projects.deliveryPlanner, component: DeliveryPlanner },
    ];
    let current = tabs[0].id;

    function onKeydown(event) {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!step) return;
        const next = tabs.findIndex((tab) => tab.id === current) + step;
        current = tabs[(next + tabs.length) % tabs.length].id;
        document.getElementById(`tab-${current}`).focus();
    }
</script>

<section id="projects" class="showcase">
    <SectionHeading kicker={projects.kicker} title={projects.title} />

    <div class="tabs" role="tablist" aria-label="{projects.kicker} {projects.title}">
        {#each tabs as { id, project }}
            <button
                role="tab"
                id="tab-{id}"
                aria-controls="panel-{id}"
                aria-selected={current === id}
                tabindex={current === id ? 0 : -1}
                on:click={() => (current = id)}
                on:keydown={onKeydown}
            >
                <b>{project.name}</b>
                <span>{project.tagline}</span>
            </button>
        {/each}
    </div>

    {#each tabs as { id, project, component }}
        <div role="tabpanel" id="panel-{id}" aria-labelledby="tab-{id}" hidden={current !== id}>
            <svelte:component this={component} {project} />
        </div>
    {/each}
</section>

<style>
    /* Keeps the text next to its demo on wide screens. */
    .tabs,
    [role="tabpanel"] {
        max-width: 80rem;
        margin-inline: auto;
    }

    .tabs {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 1rem;
        max-width: 45rem;
        margin: 1.75rem auto 2rem;
    }

    button {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 0.875rem 1.25rem;
        border: 1px solid var(--line);
        border-radius: 0.25rem;
        text-align: left;
        line-height: 1.45;
        transition: border-color 0.2s;
    }

    b {
        font-weight: 600;
        color: var(--ink);
    }

    span {
        font-size: 0.875rem;
    }

    button:hover {
        border-color: var(--mute);
    }

    button[aria-selected="true"] {
        border-color: var(--accent);
    }

    button[aria-selected="true"] b {
        color: var(--accent);
    }

    /* As wide as Career Highlights. */
    @media (min-width: 2200px) {
        [role="tabpanel"] {
            max-width: 88rem;
        }
    }

    @media (max-width: 900px) {
        .tabs {
            gap: 0.625rem;
            margin-bottom: 1.25rem;
        }

        button {
            padding: 0.75rem 0.875rem;
        }
    }

    [hidden] {
        display: none;
    }
</style>
