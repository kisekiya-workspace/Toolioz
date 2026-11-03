export type BlogSection = {
  heading: string;
  body: string[];
  bullets?: string[];
  numbered?: string[];
  table?: {
    caption?: string;
    headers: string[];
    rows: string[][];
  };
  image?: {
    src: string;
    alt: string;
    caption: string;
  };
  subheadings?: Array<{
    heading: string;
    body: string[];
    bullets?: string[];
    numbered?: string[];
  }>;
};

export type StandaloneBlog = {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  updated: string;
  updatedIso: string;
  readTime: string;
  toolLabel: string;
  toolHref: string;
  sections: BlogSection[];
  faqs: Array<{ question: string; answer: string }>;
  sources: Array<{ label: string; href: string }>;
  howTo?: {
    name: string;
    description: string;
    steps: Array<{ name: string; text: string }>;
  };
};
