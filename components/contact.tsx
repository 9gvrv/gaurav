import { Section } from "@/components/section";
import { SocialLinks } from "@/components/social-links";
import { profile } from "@/data/profile";

export function Contact() {
  const composeUrl =
    "https://mail.google.com/mail/?" +
    new URLSearchParams({
      view: "cm",
      fs: "1",
      to: profile.email,
      su: profile.contact.subject,
    }).toString();

  return (
    <Section id="contact" label="contact">
      <p className="contact-lede">{profile.contact.lede}</p>
      <p className="contact-copy">{profile.contact.copy}</p>

      <div className="contact-actions">
        <a
          href={composeUrl}
          className="email-button"
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Email ${profile.name} at ${profile.email}`}
        >
          {profile.contact.cta}
        </a>
        <a
          href={`mailto:${profile.email}`}
          className="email-address mono text-link"
        >
          {profile.email}
        </a>
      </div>

      <SocialLinks links={profile.socials} label="Contact social links" />
    </Section>
  );
}
