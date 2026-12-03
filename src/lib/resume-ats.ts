export type ResumeSource = {
  text: string;
  format: 'PDF' | 'DOCX' | 'Text';
  label: string;
  pages?: number;
  pagesWithoutText?: number[];
  layoutRisk?: boolean;
};

export type AtsCheck = { label: string; detail: string; status: 'pass' | 'review' };

const headings = {
  Summary: ['summary', 'professional summary', 'profile', 'career profile', 'objective', 'career objective', 'about me'],
  Experience: ['experience', 'work experience', 'professional experience', 'employment', 'employment history', 'work history', 'career history', 'relevant experience', 'internships'],
  Education: ['education', 'academic background', 'qualifications'],
  Skills: ['skills', 'technical skills', 'core skills', 'core competencies', 'technologies', 'technical proficiencies'],
  Projects: ['projects', 'personal projects', 'selected projects', 'key projects'],
  Certifications: ['certifications', 'certificates', 'licenses and certifications', 'licences and certifications'],
} as const;

const recognizedSkills = [
  'JavaScript', 'TypeScript', 'React', 'Next.js', 'Node.js', 'Angular', 'Vue', 'Python', 'Java', 'C++', 'C#', '.NET', 'Go', 'Rust',
  'Ruby', 'PHP', 'Swift', 'Kotlin', 'HTML', 'CSS', 'SQL', 'NoSQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Docker',
  'Kubernetes', 'AWS', 'Azure', 'GCP', 'Terraform', 'Linux', 'Git', 'GitHub', 'CI/CD', 'REST', 'GraphQL', 'Selenium',
  'PyTorch', 'TensorFlow', 'machine learning', 'data analysis', 'data visualization', 'Microsoft Excel', 'Power BI', 'Tableau',
  'financial modeling', 'financial reporting', 'bookkeeping', 'account reconciliation', 'forecasting', 'budgeting', 'auditing',
  'project management', 'product management', 'stakeholder management', 'risk management', 'process improvement', 'Agile',
  'Scrum', 'Jira', 'Salesforce', 'customer support', 'customer success', 'account management', 'lead generation', 'SEO',
  'content marketing', 'copywriting', 'user research', 'Figma', 'accessibility', 'graphic design', 'Adobe Photoshop',
  'inventory management', 'supply chain', 'quality assurance', 'data entry', 'patient care', 'clinical research',
];

const normalize = (text: string) => text.normalize('NFKC').replace(/[\u00ad\u200b\u200c\u200d\ufeff]/g, '');

function tokens(text: string): string[] {
  return normalize(text).toLowerCase().match(/ci\/cd|c\+\+|[\p{L}\p{N}]+#|(?:\.)?[\p{L}\p{N}]+(?:\.[\p{L}\p{N}]+)*/gu)?.map((token) => {
    if (token === 'nodejs') return 'node.js';
    if (token === 'nextjs') return 'next.js';
    if (token === 'cicd') return 'ci/cd';
    if (token === 'golang') return 'go';
    return token;
  }) ?? [];
}

function includesTerm(words: string[], term: string) {
  const needle = tokens(term);
  return needle.length > 0 && words.some((word, index) =>
    word === needle[0] && needle.every((part, offset) => words[index + offset] === part));
}

export function splitAtsKeywords(input: string) {
  const distinct = new Map<string, string>();
  for (const term of input.split(/[,;\n]/u)) {
    const trimmed = term.trim();
    const key = tokens(trimmed).join(' ');
    if (key && !distinct.has(key)) distinct.set(key, trimmed);
    if (distinct.size >= 60) break;
  }
  return [...distinct.values()];
}

export function suggestAtsKeywords(job: string) {
  const words = tokens(job);
  const mentionsGo = /\bgolang\b/iu.test(job)
    || /(?:[\s,/]Go\s*[,/;]|\b(?:with|using|in)\s+Go\b|\bGo\s+(?:language|development|programming)\b)/u.test(job);
  return recognizedSkills.filter((skill) => {
    if (skill === 'Go' && !mentionsGo) return false;
    return includesTerm(words, skill);
  });
}

export function analyzeResume(source: ResumeSource, keywords: string[]) {
  const text = normalize(source.text).trim();
  const lines = text.split(/\r?\n/u).map((line) => line.trim()).filter(Boolean);
  const words = tokens(text);
  const email = text.match(/[\p{L}\p{N}._%+\-]+@[\p{L}\p{N}.\-]+\.[\p{L}]{2,}/u)?.[0];
  const phone = text.match(/(?:\+\d{1,3}[ .-]?)?(?:\(\d{2,4}\)|\d{2,5})[ .-]?\d(?:[ .-]?\d){6,10}\b/gu)
    ?.find((candidate) => /[ .()+-]/u.test(candidate) || candidate.replace(/\D/g, '').length >= 10);
  const sections = Object.entries(headings)
    .filter(([, variants]) => lines.some((line) => {
      const heading = line.toLowerCase().replace(/[:\s]+$/u, '').replace(/^\d{1,2}[.)]\s+/u, '');
      return (variants as readonly string[]).includes(heading);
    }))
    .map(([label]) => label);
  const checks: AtsCheck[] = [];

  checks.push({
    label: 'Readable text',
    status: words.length > 0 && !source.pagesWithoutText?.length ? 'pass' : 'review',
    detail: !words.length
      ? 'No readable text was found. Try a text-based export or run OCR on the scanned file first.'
      : source.pagesWithoutText?.length
        ? `No text was extracted from page${source.pagesWithoutText.length > 1 ? 's' : ''} ${source.pagesWithoutText.join(', ')}. Check whether these pages are blank or scanned.`
        : `${words.length} readable word${words.length === 1 ? '' : 's'} extracted.`,
  });
  if (words.length) {
    checks.push({
      label: 'Contact details',
      status: email && phone ? 'pass' : 'review',
      detail: email && phone ? 'Found an email address and a possible phone number.'
        : email || phone ? `Found ${email ? 'an email address' : 'a possible phone number'}. Check that your other contact details appear as text.`
          : 'No email address or phone number was detected. Check your contact details near the top.',
    }, {
      label: 'Section headings',
      status: sections.length >= 2 ? 'pass' : 'review',
      detail: sections.length ? `Recognized ${sections.join(', ')}.`
        : 'Try clear headings such as Experience, Education, Skills, or Projects.',
    });
    if (source.layoutRisk) checks.push({
      label: 'PDF reading order',
      status: 'review',
      detail: 'Several lines have widely spaced text blocks. Review the extracted text in case columns or tables were read out of order.',
    });
    if (text.includes('\uFFFD') || /\(cid:\d+\)/iu.test(text)) checks.push({
      label: 'Character extraction',
      status: 'review',
      detail: 'Some characters could not be mapped to readable text. Check the extracted text or re-export with a different font.',
    });
  }

  const matched: string[] = [];
  const missing: string[] = [];
  if (words.length) for (const keyword of keywords) (includesTerm(words, keyword) ? matched : missing).push(keyword);

  return { email, phone, sections, checks, matched, missing, hasText: words.length > 0 };
}
