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
    .tabs {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
        max-width: 720px;
        margin: 28px auto 32px;
    }

    button {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 14px 20px;
        border: 1px solid var(--line);
        border-radius: 4px;
        text-align: left;
        line-height: 1.45;
        transition: border-color 0.2s;
    }

    b {
        font-weight: 600;
        color: var(--ink);
    }

    span {
        font-size: 14px;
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

    @media (max-width: 900px) {
        .tabs {
            gap: 10px;
            margin-bottom: 20px;
        }

        button {
            padding: 12px 14px;
        }
    }

    [hidden] {
        display: none;
    }
</style>
