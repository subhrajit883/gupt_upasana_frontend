/**
 * Normalizes `serviceImg` across legacy single-object records and the new
 * up-to-5 image array schema (`[{ url, publicId }]`).
 */
export const getServiceImages = (service) => {
    const raw = service?.serviceImg;
    if (Array.isArray(raw)) {
        return raw
            .map((img) => (typeof img === "string" ? img : img?.url))
            .filter(Boolean);
    }
    if (raw && typeof raw === "object" && raw.url) return [raw.url];
    if (typeof raw === "string" && raw) return [raw];
    return [];
};
