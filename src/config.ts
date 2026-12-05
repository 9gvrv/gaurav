// Single place for the content that is still placeholder.
// Every TODO below should be replaced before the site goes live.

const githubUsername = 'gauravraut'; // TODO: replace with your GitHub handle.

export const siteConfig = {
  name: 'Gaurav Raut',
  role: 'Software engineer',
  title: 'Gaurav Raut — Software engineer',
  description:
    'I build web products end to end: the interface, the API, and the systems that keep them running.',
  email: 'hello@example.com', // TODO: replace with your real email.
  resume: '/resume.pdf', // TODO: replace public/resume.pdf with your real resume.

  social: {
    github: `https://github.com/${githubUsername}`, // TODO: verify.
    linkedin: 'https://www.linkedin.com/in/gauravraut', // TODO: replace.
    x: 'https://x.com/gauravraut', // TODO: replace.
  },

  // Flip this to true once there are posts. The homepage also checks that at
  // least one post exists, so an empty section is never rendered.
  writing: {
    enabled: false,
  },

  // Contribution data is fetched at build time. Without GITHUB_TOKEN the strip
  // is omitted entirely. Rebuild on a daily schedule (cron or deploy hook) so
  // the grid stays current.
  github: {
    enabled: true,
    username: githubUsername,
    weeks: 52,
  },
} as const;
