import type { ResumeData } from '@/app/pdftools/resume-generator/resume-types';

export const ATS_TEMPLATE = 'ats-classic';
export type ResumeBlock = { kind: 'name' | 'headline' | 'contact' | 'section' | 'entry' | 'detail' | 'body' | 'bullet'; text: string };

export function resumeContent(data: ResumeData): ResumeBlock[] {
  const blocks: ResumeBlock[] = [];
  const add = (kind: ResumeBlock['kind'], text: string) => {
    const value = text.trim();
    if (value) blocks.push({ kind, text: value });
  };
  const join = (...parts: string[]) => parts.map((part) => part.trim()).filter(Boolean).join(' | ');
  const dates = (start: string, end: string) => [start.trim(), end.trim()].filter(Boolean).join(' - ');

  add('name', data.contact.fullName);
  add('headline', data.contact.headline);
  add('contact', join(data.contact.email, data.contact.phone, data.contact.location));
  add('contact', join(data.contact.linkedin, data.contact.github, data.contact.website));
  if (data.summary.trim()) {
    add('section', 'Summary');
    add('body', data.summary);
  }
  const experience = data.experience.filter((entry) => [
    entry.title, entry.company, entry.location, entry.startDate, entry.endDate, ...entry.bullets,
  ].some((value) => value.trim()));
  if (experience.length) add('section', 'Experience');
  for (const entry of experience) {
    add('entry', join(entry.title, entry.company));
    add('detail', join(entry.location, dates(entry.startDate, entry.endDate)));
    for (const bullet of entry.bullets) add('bullet', bullet);
  }
  const projects = data.projects.filter((entry) => [entry.name, entry.tech, entry.description].some((value) => value.trim()));
  if (projects.length) add('section', 'Projects');
  for (const entry of projects) {
    add('entry', entry.name);
    add('detail', entry.tech);
    add('body', entry.description);
  }
  const education = data.education.filter((entry) => [
    entry.degree, entry.school, entry.location, entry.startDate, entry.endDate, entry.gpa,
  ].some((value) => value.trim()));
  if (education.length) add('section', 'Education');
  for (const entry of education) {
    add('entry', join(entry.degree, entry.school));
    add('detail', join(entry.location, dates(entry.startDate, entry.endDate), entry.gpa.trim() ? `GPA: ${entry.gpa.trim()}` : ''));
  }
  if (data.skills.trim()) {
    add('section', 'Skills');
    add('body', data.skills);
  }
  return blocks;
}
