import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { profile } from "@/data/profile";
import { useLocale } from "@/i18n/useLocale";

export function Footer({
  registerRef,
}: {
  registerRef: (el: Element | null) => void;
}) {
  const { t } = useLocale();

  return (
    <>
      <Section
        id="contact"
        registerRef={registerRef}
        ariaLabel={t("contact.title")}
        className="text-center"
      >
        <SectionHeading
          index="05"
          align="center"
          title={t("contact.title")}
          subtitle={t("contact.pitch")}
        />
        <Reveal delay={0.15}>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href={`mailto:${profile.email}`}
              className="rounded-full bg-erp px-6 py-3 text-sm font-medium text-white transition hover:-translate-y-0.5 hover:bg-erp-soft hover:shadow-[0_8px_24px_-8px_var(--color-erp)] motion-reduce:hover:translate-y-0 focus-visible:ring-2 focus-visible:ring-glow focus-visible:ring-offset-2 focus-visible:ring-offset-bg focus-visible:outline-none"
            >
              {t("contact.email")}
            </a>
            <a
              href={profile.linkedin}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-border px-6 py-3 text-sm font-medium text-ink transition hover:-translate-y-0.5 hover:border-glow motion-reduce:hover:translate-y-0 focus-visible:ring-2 focus-visible:ring-glow focus-visible:ring-offset-2 focus-visible:ring-offset-bg focus-visible:outline-none"
            >
              {t("contact.linkedin")}
            </a>
          </div>
          <p className="mt-6 text-xs text-ink-dim">{profile.location}</p>
        </Reveal>
      </Section>
      <footer className="border-t border-border/60 px-6 py-8 text-center text-xs text-ink-dim">
        <p>
          © {new Date().getFullYear()} {profile.name}. {t("footer.rights")}
        </p>
        <p className="mt-1">{t("footer.builtWith")}</p>
      </footer>
    </>
  );
}
