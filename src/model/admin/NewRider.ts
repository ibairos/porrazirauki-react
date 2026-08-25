// An interface rather than a class, per §5.1 of CODE_REVIEW_FINDINGS.md ("prefer
// plain interfaces over classes when there's no behavior attached"). The sibling
// NewCompetition/NewQuestion are still classes only because converting them means
// touching their call sites (FOLLOWUPS.md §4.3); this file has none to touch, and
// every field is optional so the page can hold partial form state.
interface NewRider {
    name?: string;
    country?: string;
    img?: string;
    link?: string;
}

export default NewRider;
