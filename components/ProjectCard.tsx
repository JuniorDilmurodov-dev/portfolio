"use client";

import { motion, type Variants } from "motion/react";
import Image from "next/image";
import { useSyncExternalStore } from "react";

import type { Project, ProjectAccess } from "@/types";

interface ProjectCardProps {
  readonly project: Project;
}

const card: Variants = {
  rest: { y: 0 },
  hover: { y: -4, transition: { duration: 0.2, ease: [0.22, 1, 0.36, 1] } },
};

/**
 * The accent border is a separate overlay faded in on hover rather than an
 * animated border-color, so the palette stays defined in one place (CSS vars)
 * while Framer Motion still owns the transition.
 */
const accentBorder: Variants = {
  rest: { opacity: 0, transition: { duration: 0.2 } },
  hover: { opacity: 1, transition: { duration: 0.2 } },
};

const preview: Variants = {
  rest: {
    filter: "grayscale(1) contrast(0.95)",
    transition: { duration: 0.25 },
  },
  hover: {
    filter: "grayscale(0) contrast(1)",
    transition: { duration: 0.25 },
  },
};

/**
 * Tinted glass panel behind the tag row only — never over the screenshot,
 * so thumbnail contrast is never at risk.
 */
const glassOverlay: Variants = {
  rest: { opacity: 0, transition: { duration: 0.2 } },
  hover: { opacity: 1, transition: { duration: 0.2 } },
};

/** Only flagged when a visitor cannot simply look at the thing. */
const ACCESS_LABEL: Record<ProjectAccess, string | null> = {
  live: null,
  login: "Login required",
  internal: "Internal system",
};

function subscribeToHoverCapability(onChange: () => void): () => void {
  const query = window.matchMedia("(hover: none)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getHoverCapabilitySnapshot(): boolean {
  return window.matchMedia("(hover: none)").matches;
}

function getHoverCapabilityServerSnapshot(): boolean {
  return false;
}

export default function ProjectCard({
  project,
}: ProjectCardProps): React.JSX.Element {
  const accessLabel = ACCESS_LABEL[project.access];
  const isLinkable = project.href !== undefined;

  // Devices with no hover (touch) get the same glass reveal by scrolling
  // the card into view instead.
  const isTouch = useSyncExternalStore(
    subscribeToHoverCapability,
    getHoverCapabilitySnapshot,
    getHoverCapabilityServerSnapshot,
  );

  const Container = isLinkable ? motion.a : motion.div;

  return (
    <Container
      href={isLinkable ? project.href : undefined}
      target={isLinkable ? "_blank" : undefined}
      rel={isLinkable ? "noopener noreferrer" : undefined}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileFocus={isLinkable ? "hover" : undefined}
      whileInView={isTouch ? "hover" : undefined}
      viewport={isTouch ? { once: true, amount: 0.5 } : undefined}
      variants={card}
      className="relative flex h-full flex-col border border-hairline bg-paper"
    >
      <motion.span
        aria-hidden="true"
        variants={accentBorder}
        className="pointer-events-none absolute inset-0 z-10 border border-accent"
      />

      {project.image === null ? (
        // Keeps every card the same shape when there is nothing to show.
        <div className="flex aspect-16/9 w-full items-center justify-center border-b border-hairline bg-hairline/40">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            {accessLabel ?? "No preview"}
          </p>
        </div>
      ) : (
        // The screenshot sits inset like a window on a muted panel, so it reads
        // as a preview rather than a full-bleed photo and its edges never crop.
        <div className="aspect-16/9 w-full overflow-hidden border-b border-hairline bg-hairline/40 px-3 pt-3 sm:px-4 sm:pt-4">
          <motion.div
            variants={preview}
            className="relative h-full w-full overflow-hidden rounded-t-md border border-b-0 border-hairline shadow-[0_8px_24px_-12px_rgba(0,0,0,0.25)]"
          >
            <Image
              src={project.image}
              alt={`${project.title} interface`}
              fill
              sizes="(min-width: 640px) 45vw, 90vw"
              className="object-cover object-left-top"
            />
          </motion.div>
        </div>
      )}

      <div className="flex flex-1 flex-col p-6 md:p-8">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-display text-lg tracking-tight sm:text-xl">
            {project.title}
          </h3>
          {isLinkable ? (
            <span
              aria-hidden="true"
              className="mt-1 font-mono text-sm text-muted"
            >
              ↗
            </span>
          ) : null}
        </div>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
          <p className="font-mono text-xs text-accent">{project.domain}</p>
          {/* The placeholder panel already carries this label. */}
          {accessLabel === null || project.image === null ? null : (
            <p className="border border-hairline px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
              {accessLabel}
            </p>
          )}
        </div>

        <p className="mt-5 flex-1 text-sm leading-relaxed text-muted">
          {project.description}
        </p>

        <div className="relative mt-7 -m-2 p-2">
          <motion.span
            aria-hidden="true"
            variants={glassOverlay}
            className="pointer-events-none absolute inset-0 rounded-[inherit] bg-[#146B6B]/[0.08] backdrop-blur-[8px]"
          />
          <ul className="relative flex flex-wrap gap-x-3 gap-y-2">
            {project.tags.map((tag) => (
              <li
                key={tag}
                className="border border-hairline px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-muted"
              >
                {tag}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {isLinkable ? (
        <span className="sr-only">(opens in a new tab)</span>
      ) : null}
    </Container>
  );
}
