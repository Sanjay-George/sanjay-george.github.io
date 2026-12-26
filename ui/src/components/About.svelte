<script>
    import { impact } from "../content/work.json";
    import Results from "./Results.svelte";

    const about = [
        {
            date: "January 2025",
            title: "Tech Lead / Senior Software Engineer at newboxes / master.ing GmbH",
            description:
                "Set direction for multi-tenant platform. Improved existing tools and delivery reliability, and drove hiring and onboarding. Scoped, built and load-tested RAG-based AI troubleshooting assistant in 4 weeks for under €1,000.",
            results: impact.techLead,
        },
        {
            date: "January 2023",
            title: "Software Engineer (Werkstudent / Intern) at newboxes GmbH",
            description:
                "Automated key container logistics operations, integrating live ETAs and deviation alerts for a fleet of 160-200 trucks.",
            results: impact.workingStudent,
        },
        {
            date: "April 2022",
            title: "Moved to Germany, Pursued MSc in Applied Computer Science",
            description:
                "Studied at Hochschule Fulda, focusing on AI, cloud computing, data engineering, and distributed systems.",
            results: impact.masters,
        },
        {
            date: "April 2021",
            title: "Team Lead at CarTrade Tech",
            description:
                "Led team of 8 at BikeWale (1M+ daily users). Scoped its move to a shared lead microservice, delivered with no major defects.",
            results: impact.teamLead,
        },
        {
            date: "June 2018",
            title: "Software Development Engineer at CarTrade Tech",
            description:
                "Refactored business-critical lead flow and its tracking. Raised search traffic and ad revenue by improving Core Web Vitals and ad rendering.",
            results: impact.developmentEngineer,
        },
    ];
</script>

<section id="about" class="h-fit lg:mb-20">
    <p class="section__text__p1 mb-1">
        <span
            class="font-medium text-accent">A glimpse at my</span
        >
    </p>
    <h1
        class="title sm:mb-7 mt-0 text-3xl font-extrabold
        md:text-5xl lg:text-6xl text-slate-500 dark:text-slate-200"
    >
        Career Highlights
    </h1>

    <div class="text-xl sm:border sm:rounded-3xl sm:px-16">
        <div class="my-5 sm:my-10 text-slate-500 dark:text-slate-200">
            Software engineer with 7+ years of experience. I build simple, robust
            systems and foundations other developers build on.
        </div>
        <div>
            <ol class="relative border-s border-slate-200">
                {#each about as item}
                    <li class="mb-6 ml-10 ms-4">
                        <div
                            class="absolute w-3 h-3 bg-slate-200 rounded-full mt-1.5 -start-1.5
                            border border-white"
                        ></div>
                        <time
                            class="text-xs font-extralight leading-none dark:text-slate-50"
                            >{item.date}</time
                        >
                        <h3
                            class="text-xl font-semibold text-slate-900 dark:text-slate-100"
                        >
                            {item.title}
                        </h3>
                        {#if item.description}
                            <p
                                class="mb-1 mt-3 sm:text-xl font-normal text-slate-400
                                hover:text-slate-500 transition-colors ease-in-out duration-300"
                            >
                                {item.description}
                            </p>
                        {/if}

                        {#if item.results}
                            <Results results={item.results} />
                        {/if}
                    </li>
                {/each}
            </ol>
        </div>
    </div>
</section>
