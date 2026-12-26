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

<section id="projects" class="showcase h-fit lg:mb-20">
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
        display: flex;
        justify-content: center;
        gap: 32px;
        margin: 28px 0 20px;
    }

    button {
        min-height: 44px;
        border-bottom: 1px solid transparent;
    }

    button:hover {
        color: var(--ink);
    }

    button[aria-selected="true"] {
        color: var(--ink);
        border-color: var(--ink);
    }

    [hidden] {
        display: none;
    }
</style>
