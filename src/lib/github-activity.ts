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

interface PublicContribution {
  date: string;
  count: number;
}

interface PublicCalendarResponse {
  total?: { lastYear?: number };
  contributions?: PublicContribution[];
}

const cachePath = resolve(process.cwd(), 'src/data/github-activity.json');
const apiUrl = `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(profile.githubUsername)}?y=last`;

function isValidDate(value: string): boolean {
  const parsedDate = new Date(`${value}T00:00:00Z`);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(parsedDate.getTime()) &&
    parsedDate.toISOString().slice(0, 10) === value
  );
}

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
      if (!day || typeof day.date !== 'string' || !isValidDate(day.date)) return null;
      if (!Number.isInteger(day.contributionCount) || day.contributionCount < 0) return null;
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

function normalizePublicResponse(value: unknown): GitHubCalendar | null {
  if (!value || typeof value !== 'object') return null;

  const response = value as PublicCalendarResponse;
  if (!Array.isArray(response.contributions) || response.contributions.length === 0) {
    return null;
  }

  const countByDate = new Map<string, number>();
  for (const contribution of response.contributions) {
    if (
      !contribution ||
      typeof contribution.date !== 'string' ||
      !isValidDate(contribution.date) ||
      !Number.isInteger(contribution.count) ||
      contribution.count < 0 ||
      countByDate.has(contribution.date)
    ) {
      return null;
    }
    countByDate.set(contribution.date, contribution.count);
  }

  const dates = [...countByDate.keys()].sort();
  const firstDate = new Date(`${dates[0]}T00:00:00Z`);
  firstDate.setUTCDate(firstDate.getUTCDate() - firstDate.getUTCDay());
  const lastDate = new Date(`${dates[dates.length - 1]}T00:00:00Z`);
  lastDate.setUTCDate(lastDate.getUTCDate() + (6 - lastDate.getUTCDay()));

  const weeks: GitHubWeek[] = [];
  const cursor = new Date(firstDate);
  while (cursor <= lastDate) {
    const contributionDays: GitHubDay[] = [];
    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const date = cursor.toISOString().slice(0, 10);
      contributionDays.push({ date, contributionCount: countByDate.get(date) ?? 0 });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
    weeks.push({ contributionDays });
  }

  const sum = [...countByDate.values()].reduce((total, count) => total + count, 0);
  const apiTotal = response.total?.lastYear;
  const totalContributions =
    typeof apiTotal === 'number' && Number.isInteger(apiTotal) && apiTotal >= 0
      ? apiTotal
      : sum;

  return parseCalendar({ totalContributions, weeks });
}

async function readCache(): Promise<GitHubCalendar | null> {
  try {
    const content = await readFile(cachePath, 'utf8');
    return parseCalendar(JSON.parse(content));
  } catch {
    return null;
  }
}

export async function getGithubActivity(enabled: boolean): Promise<GitHubCalendar | null> {
  if (!enabled) return null;

  let freshCalendar: GitHubCalendar | null = null;
  let fetchFailure = 'the public contributions API returned no valid calendar';

  try {
    const response = await fetch(apiUrl, {
      headers: { 'User-Agent': 'gaurav-raut-portfolio' },
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`Public contributions API responded with ${response.status}`);
    }

    freshCalendar = normalizePublicResponse(await response.json());
  } catch (error) {
    fetchFailure = error instanceof Error ? error.message : String(error);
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
