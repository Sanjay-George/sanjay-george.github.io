<script>
	import About from "./components/About.svelte";
	import Contact from "./components/Contact.svelte";
	import Experience from "./components/Experience.svelte";
	import Footer from "./components/Footer.svelte";
	import Impact from "./components/Impact.svelte";
	import Nav from "./components/Nav.svelte";
	import Profile from "./components/Profile.svelte";
	import Projects from "./components/Projects.svelte";
</script>

<Nav />

<main>
	<Profile />
	<About />
	<Impact />
	<Projects />
	<!-- <Experience /> -->
	<Contact />
</main>

<Footer />
