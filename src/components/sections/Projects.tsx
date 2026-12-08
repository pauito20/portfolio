import { Section } from "@/components/ui/Section";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { projects } from "@/data/projects";
import { useLocale } from "@/i18n/useLocale";

export function Projects({
  registerRef,
}: {
  registerRef: (el: Element | null) => void;
}) {
  const { t } = useLocale();

  return (
    <Section
      id="projects"
      registerRef={registerRef}
      ariaLabel={t("projects.title")}
    >
      <SectionHeading
        index="04"
        title={t("projects.title")}
        subtitle={t("projects.subtitle")}
      />
      <Reveal stagger={0.1} className="mt-10 grid gap-6">
        {projects.map((project) => (
          <Reveal.Item key={project.id}>
            <ProjectCard project={project} />
          </Reveal.Item>
        ))}
      </Reveal>
    </Section>
  );
}
