import type { ReactNode } from "react";
import { ChevronIcon } from "@/components/icons";

type SectionProps = {
  id: string;
  label: string;
  children: ReactNode;
  className?: string;
  /** Render the body inside a native <details> disclosure. */
  collapsible?: boolean;
  /** Initial disclosure state; content is visible by default. */
  defaultOpen?: boolean;
};

export function Section({
  id,
  label,
  children,
  className = "",
  collapsible = false,
  defaultOpen = true,
}: SectionProps) {
  const labelId = `${id}-label`;
  const heading = (
    <h2 id={labelId} className="section-label">
      {label}
    </h2>
  );

  return (
    <section
      id={id}
      data-section={id}
      data-collapsible={collapsible ? "true" : undefined}
      aria-labelledby={labelId}
      className={`section-shell ${className}`.trim()}
    >
      {collapsible ? (
        <details className="section-details" open={defaultOpen}>
          <summary className="section-summary">
            {heading}
            <span className="section-toggle">
              <ChevronIcon />
            </span>
          </summary>
          <div className="section-collapsible-content">
            <div className="section-body">{children}</div>
          </div>
        </details>
      ) : (
        <div className="section-grid">
          <div className="section-rail">{heading}</div>
          <div className="section-body">{children}</div>
        </div>
      )}
    </section>
  );
}
