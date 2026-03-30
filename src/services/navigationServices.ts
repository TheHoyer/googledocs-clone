export const scrollToSectionById = (sectionId: string): boolean => {
  if (typeof window === "undefined") {
    return false;
  }

  const targetSection = window.document.getElementById(sectionId);

  if (!targetSection) {
    return false;
  }

  const header = window.document.querySelector("header");
  const headerHeight = header instanceof HTMLElement ? header.offsetHeight : 0;

  const targetTop =
    targetSection.getBoundingClientRect().top + window.scrollY - headerHeight - 14;

  window.scrollTo({
    top: Math.max(targetTop, 0),
    behavior: "smooth",
  });

  targetSection.classList.add("section-highlight");

  window.setTimeout(() => {
    targetSection.classList.remove("section-highlight");
  }, 900);

  return true;
};