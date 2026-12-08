import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Timeline } from "@/components/ui/Timeline";
import { experience } from "@/data/experience";
import { useLocale } from "@/i18n/useLocale";

export function Experience({
  registerRef,
}: {
  registerRef: (el: Element | null) => void;
}) {
  const { t } = useLocale();

  return (
    <Section
      id="experience"
      registerRef={registerRef}
      ariaLabel={t("experience.title")}
    >
      <SectionHeading index="02" title={t("experience.title")} />
      <Reveal delay={0.1} className="mt-10">
        <Timeline items={experience} />
      </Reveal>
    </Section>
  );
}
