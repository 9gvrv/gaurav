import type { Metadata } from "next";
import Link from "next/link";
import { DownloadIcon, ExternalLinkIcon } from "@/components/icons";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { profile } from "@/data/profile";

const { resume } = profile;

export const metadata: Metadata = {
  title: `Résumé — ${profile.name}`,
  description: `Read or download the latest résumé of ${profile.name}.`,
  alternates: { canonical: resume.pageUrl },
  openGraph: {
    type: "article",
    url: resume.pageUrl,
    title: `Résumé — ${profile.name}`,
    description: `Read or download the latest résumé of ${profile.name}.`,
  },
  twitter: {
    card: "summary_large_image",
    title: `Résumé — ${profile.name}`,
    description: `Read or download the latest résumé of ${profile.name}.`,
  },
};

export default function ResumePage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="frame resume-page" tabIndex={-1}>
        <p className="resume-eyebrow mono">Resume / CV</p>
        <h1 className="resume-title">Résumé</h1>
        <p className="resume-lede">{resume.lede}</p>

        <div className="resume-actions">
          <a
            className="button-outline"
            href={resume.url}
            download={resume.filename}
          >
            <DownloadIcon className="button-outline-icon" />
            Download PDF
          </a>
          <a
            className="resume-action-link text-link"
            href={resume.url}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open in a new tab
            <ExternalLinkIcon className="resume-action-icon" />
          </a>
        </div>

        <div className="resume-viewer">
          <div className="resume-viewer-bar">
            <span className="resume-viewer-file">{resume.filename}</span>
            <span className="resume-viewer-tag">PDF</span>
          </div>
          <object
            className="resume-object"
            data={resume.url}
            type="application/pdf"
            aria-label={`${profile.name} résumé, PDF document`}
          >
            <div className="resume-fallback">
              <p>
                This browser cannot display PDFs inline. You can still open the
                document in a new tab or download it using the links above.
              </p>
              <a className="text-link" href={resume.url}>
                Open {resume.filename}
              </a>
            </div>
          </object>
        </div>

        <p className="resume-back">
          <Link className="text-link mono" href="/">
            ← Back to portfolio
          </Link>
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
