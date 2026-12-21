import { getCollection, getEntry } from 'astro:content';

const isPublic = <T extends { data: { visibility?: string } }>(e: T) => e.data.visibility !== 'hidden';
const time = (d?: Date | null) => (d ? d.getTime() : 0);

export async function getProfile() {
  const p = await getEntry('profile', 'profile');
  if (!p) throw new Error('src/content/profile/profile.yaml is missing');
  return p.data;
}

export async function getFpv() {
  const f = await getEntry('fpv', 'fpv');
  if (!f) throw new Error('src/content/fpv/fpv.yaml is missing');
  const d = f.data;
  return {
    ...d,
    results: [...d.results].sort((a, b) => time(b.date) - time(a.date)),
    spotlights: [...d.spotlights].sort((a, b) => time(b.date) - time(a.date)),
    judging: [...d.judging].sort((a, b) => b.year - a.year),
    shoots: [...d.shoots].sort((a, b) => time(b.date) - time(a.date)),
    sponsors: [...d.sponsors].sort((a, b) => time(a.start) - time(b.start)),
  };
}

export async function getJobs() {
  return (await getCollection('experience', isPublic))
    .filter((e) => e.data.kind === 'job')
    .sort((a, b) => time(b.data.start) - time(a.data.start));
}

export async function getEducation() {
  return (await getCollection('experience', isPublic)).filter((e) => e.data.kind === 'education');
}

export async function getRailSpans() {
  return (await getCollection('experience', isPublic)).sort((a, b) => time(a.data.start) - time(b.data.start));
}

export async function getOrganizations() {
  return (await getCollection('organizations', isPublic)).sort((a, b) => time(b.data.start) - time(a.data.start));
}

export async function getProjects() {
  return (await getCollection('projects', isPublic)).sort((a, b) => a.data.order - b.data.order || b.data.year - a.data.year);
}

export async function getDesignWorks() {
  const yearOf = (e: { data: { date?: Date | null; year?: number | null } }) =>
    e.data.date ? e.data.date.getFullYear() + e.data.date.getMonth() / 12 : (e.data.year ?? 0);
  return (await getCollection('designWorks', isPublic)).sort((a, b) => yearOf(b) - yearOf(a));
}

export async function getExercises() {
  return (await getCollection('exercises', isPublic)).sort((a, b) => time(b.data.start) - time(a.data.start));
}

export async function getArtworks() {
  return (await getCollection('artworks', isPublic)).sort((a, b) => time(b.data.date) - time(a.data.date));
}

export async function getRecognitions() {
  return (await getCollection('recognitions', isPublic)).sort((a, b) => time(b.data.date) - time(a.data.date));
}

export async function getCertifications() {
  return (await getCollection('certifications', isPublic)).sort((a, b) => time(b.data.issued) - time(a.data.issued));
}

/** Counts shown next to sidebar items. Always computed from real entries. */
export async function getCounts() {
  const [jobs, projects, design, exercises, artworks, recognitions, certifications] = await Promise.all([
    getJobs(),
    getProjects(),
    getDesignWorks(),
    getExercises(),
    getArtworks(),
    getRecognitions(),
    getCertifications(),
  ]);
  return {
    experience: jobs.length,
    projects: projects.length,
    design: design.length,
    exercises: exercises.length,
    artworks: artworks.length,
    record: recognitions.length + certifications.length,
  };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const fmtMonth = (d?: Date | null) => (d ? `${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}` : 'Present');
export const fmtRange = (a?: Date | null, b?: Date | null) => `${fmtMonth(a)} to ${fmtMonth(b)}`;

export function duration(a: Date, b?: Date | null) {
  const end = b ?? new Date();
  const months = (end.getUTCFullYear() - a.getUTCFullYear()) * 12 + (end.getUTCMonth() - a.getUTCMonth()) + 1;
  const y = Math.floor(months / 12);
  const m = months % 12;
  return [y ? `${y} yr${y > 1 ? 's' : ''}` : '', m ? `${m} mo` : ''].filter(Boolean).join(' ');
}

export const isExpired = (d?: Date | null) => (d ? d.getTime() < Date.now() : false);
