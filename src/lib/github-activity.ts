import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { profile } from '../data/profile';

export interface GitHubDay {
  contributionCount: number;
  date: string;
}

export interface GitHubWeek {
  contributionDays: GitHubDay[];
}

export interface GitHubCalendar {
  totalContributions: number;
  weeks: GitHubWeek[];
}

interface GitHubResponse {
  data?: {
    user?: {
      contributionsCollection?: {
        contributionCalendar?: GitHubCalendar;
      };
    };
  };
  errors?: { message: string }[];
}

const cachePath = resolve(process.cwd(), 'src/data/github-activity.json');

function parseCalendar(value: unknown): GitHubCalendar | null {
  if (!value || typeof value !== 'object') return null;

  const calendar = value as Partial<GitHubCalendar>;
  if (
    typeof calendar.totalContributions !== 'number' ||
    !Number.isInteger(calendar.totalContributions) ||
    calendar.totalContributions < 0 ||
    !Array.isArray(calendar.weeks) ||
    calendar.weeks.length === 0
  ) {
    return null;
  }

  const weeks = calendar.weeks.map((week) => {
    if (!week || !Array.isArray(week.contributionDays)) return null;
    const days = week.contributionDays.map((day) => {
      if (!day || typeof day.date !== 'string') return null;
      const parsedDate = new Date(`${day.date}T00:00:00Z`);
      if (
        Number.isNaN(parsedDate.getTime()) ||
        parsedDate.toISOString().slice(0, 10) !== day.date ||
        !Number.isInteger(day.contributionCount) ||
        day.contributionCount < 0
      ) {
        return null;
      }
      return { date: day.date, contributionCount: day.contributionCount };
    });
    return days.some((day) => day === null) ? null : { contributionDays: days };
  });

  if (weeks.some((week) => week === null)) return null;
  return {
    totalContributions: calendar.totalContributions,
    weeks: weeks as GitHubWeek[],
  };
}

async function readCache(): Promise<GitHubCalendar | null> {
  try {
    const content = await readFile(cachePath, 'utf8');
    return parseCalendar(JSON.parse(content));
  } catch {
    return null;
  }
}

export async function getGithubActivity(
  enabled: boolean,
  token?: string,
): Promise<GitHubCalendar | null> {
  if (!enabled) return null;

  let freshCalendar: GitHubCalendar | null = null;
  let fetchFailure = token ? 'GitHub returned no contribution calendar' : 'GITHUB_TOKEN is not set';

  if (token) {
    try {
      const response = await fetch('https://api.github.com/graphql', {
        method: 'POST',
        headers: {
          Authorization: `bearer ${token}`,
          'Content-Type': 'application/json',
          'User-Agent': 'gaurav-raut-portfolio',
        },
        body: JSON.stringify({
          query: `
            query ($login: String!) {
              user(login: $login) {
                contributionsCollection {
                  contributionCalendar {
                    totalContributions
                    weeks {
                      contributionDays {
                        contributionCount
                        date
                      }
                    }
                  }
                }
              }
            }
          `,
          variables: { login: profile.githubUsername },
        }),
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        throw new Error(`GitHub API responded with ${response.status}`);
      }

      const payload = (await response.json()) as GitHubResponse;
      if (payload.errors?.length) {
        throw new Error(payload.errors.map((error) => error.message).join('; '));
      }

      freshCalendar = parseCalendar(
        payload.data?.user?.contributionsCollection?.contributionCalendar,
      );
    } catch (error) {
      fetchFailure = error instanceof Error ? error.message : String(error);
    }
  }

  if (freshCalendar) {
    try {
      await writeFile(cachePath, `${JSON.stringify(freshCalendar, null, 2)}\n`, 'utf8');
    } catch (error) {
      console.warn(
        `[GitHubActivity] Could not update the contribution cache: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
    return freshCalendar;
  }

  const cachedCalendar = await readCache();
  if (cachedCalendar) {
    console.warn(`[GitHubActivity] ${fetchFailure}; using cached contribution data.`);
    return cachedCalendar;
  }

  console.warn(
    `[GitHubActivity] ${fetchFailure}; no valid contribution cache exists, so the section is hidden.`,
  );
  return null;
}
