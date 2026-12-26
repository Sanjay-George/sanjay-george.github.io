<script>
    import EmailIcon from "./icons/EmailIcon.svelte";
    import LinkedInIcon from "./icons/LinkedInIcon.svelte";
</script>

<section id="contact">
    <p class="section__text__p1">
        <span
            class="font-medium text-accent">Get in Touch</span
        >
    </p>
    <h1
        class="title md:mb-5 mt-0 text-3xl font-extrabold md:text-5xl lg:text-6xl
        text-slate-500 dark:text-slate-200"
    >
        Contact Me
    </h1>
    <div class="contact-info-upper-container">
        <a class="contact-info-container group" href="mailto:sanjaygeorge16@gmail.com">
            <EmailIcon size={10} color="slate-400" />
            <p
                class="text-slate-500 dark:text-slate-300 group-hover:text-accent
                transition-colors ease-in-out duration-300"
            >
                sanjaygeorge16@gmail.com
            </p>
        </a>
        <a
            class="contact-info-container group"
            target="_blank"
            href="https://www.linkedin.com/in/sanjay-george/"
        >
            <LinkedInIcon size={10} color="slate-400" />
            <p
                class="text-slate-500 dark:text-slate-300 group-hover:text-accent
                transition-colors ease-in-out duration-300"
            >
                LinkedIn
            </p>
        </a>
    </div>
</section>
