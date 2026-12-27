import { tick } from "svelte";

// Applies a change that moves the page, and scrolls so that the element stays where it was.
export async function holdInPlace(element, change) {
    const top = element.getBoundingClientRect().top;
    change();
    await tick();
    scrollBy({ top: element.getBoundingClientRect().top - top, behavior: "instant" });
}
