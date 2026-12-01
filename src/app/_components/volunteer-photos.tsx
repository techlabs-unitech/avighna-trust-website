import styles from "./volunteer-photos.module.css";

const photos = [
  { src: "/images/audit-replacements/panchamukhi-new.jpg", alt: "Photograph of an educational setting", caption: "Teaching & Sanskrit" },
  { src: "/images/donation/go-danam.jpg", alt: "Photograph of cattle care", caption: "Goshala service" },
  { src: "/images/audit-replacements/puja-new.jpg", alt: "Photograph of Hindu worship", caption: "Temple services" },
  { src: "/images/audit-replacements/library-new.jpg", alt: "Photograph of a library", caption: "Library care" },
  { src: "/images/audit-replacements/homa-new.jpg", alt: "Photograph of a religious ceremony", caption: "Events & festivals" },
  { src: "/images/audit-replacements/community-kitchen-new.jpg", alt: "Photograph of community food service", caption: "Community outreach" },
];

/** A band of pictures of volunteers at work, shown above the ways to contribute. */
export function VolunteerPhotos() {
  return (
    <ul aria-label="Photographs of volunteering opportunities" className={styles.grid}>
      {photos.map((p) => (
        <li key={p.src}>
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img alt={p.alt} height={300} loading="lazy" src={p.src} width={400} />
            <figcaption>{p.caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
