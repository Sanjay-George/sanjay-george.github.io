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
                on:keydown={onKeydown}>{project.name}</button
            >
        {/each}
    </div>

    {#each tabs as { id, project, component }}
        <div role="tabpanel" id="panel-{id}" aria-labelledby="tab-{id}" hidden={current !== id}>
            <svelte:component this={component} {project} />
        </div>
    {/each}
</section>

<style>
    .tabs {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        width: fit-content;
        margin: 1.5rem auto 2rem;
        border: 1px solid var(--line);
        border-radius: 0.25rem;
    }

    button {
        min-height: 2.5rem;
        padding: 0 1.5rem;
        border-radius: 0.1875rem;
        font-weight: 600;
        color: var(--ink);
        transition: background-color 0.2s;
    }

    button:hover {
        background: #f8f8f9;
    }

    button[aria-selected="true"] {
        background: color-mix(in srgb, var(--accent) 8%, transparent);
        color: var(--accent);
    }

    /* Keeps the text next to its demo on wide screens. */
    [role="tabpanel"] {
        max-width: 80rem;
        margin-inline: auto;
    }

    /* As wide as Career Highlights. */
    @media (min-width: 2200px) {
        [role="tabpanel"] {
            max-width: 88rem;
        }
    }

    @media (max-width: 900px) {
        .tabs {
            width: auto;
            max-width: 30rem;
            margin-bottom: 1.25rem;
        }

        button {
            min-height: 2.75rem;
            padding: 0 0.25rem;
        }
    }

    [hidden] {
        display: none;
    }
</style>
