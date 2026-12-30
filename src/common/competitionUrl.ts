/** What names the competition in the address of a page: /standings?competition=tour2027 */
export const COMPETITION_PARAM = "competition";

/** The address of a page that starts with that competition, or with the one it prefers if there's none. */
export const getCompetitionUrl = (path: string, code: string | null | undefined): string => (
    code ? `${path}?${COMPETITION_PARAM}=${encodeURIComponent(code)}` : path
);
