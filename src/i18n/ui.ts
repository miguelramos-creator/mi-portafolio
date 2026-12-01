export const locales = ['en', 'es', 'fr'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'en';

const en = {
  'site.title': 'Miguel Ramos | Biomechanical engineer',
  'site.description':
    'Portfolio of Miguel Ramos, a biomechanical engineer building low-cost devices that work with the body.',
  'a11y.skip': 'Skip to content',
  'nav.home': 'Home',
  'nav.about': 'About',
  'nav.projects': 'Projects',
  'nav.experience': 'Experience',
  'nav.leadership': 'Leadership',
  'nav.contact': 'Contact',
  'nav.label': 'Main navigation',
  'nav.open': 'Open menu',
  'nav.close': 'Close menu',
  'theme.label': 'Light theme',
  'lang.label': 'Language',
  'lang.en': 'English',
  'lang.es': 'Español',
  'lang.fr': 'Français',
  'footer.linkedin': 'LinkedIn profile',
  'footer.scholar': 'Google Scholar profile',
  'footer.social': 'Profiles',
  'footer.copyright': '© {year} {name}. All rights reserved.',
  'home.tagline': 'Biomechanical engineer building low-cost devices that work with the body.',
  'home.sections': 'Site sections',
  'about.title': 'About',
  'about.photo.alt': 'Portrait of Miguel Ramos',
  'about.collage.label': 'Photo collage',
  'about.collage.alt': 'Photo of Miguel Ramos {n}',
  'about.brains.label': 'Explore more about me',
  'about.explore': 'Explore',
  'about.back': '← Back to About',
  'about.left.title': 'Left brain',
  'about.left.desc': 'Research interests and the technical skills I work with.',
  'about.right.title': 'Right brain',
  'about.right.desc': 'Music, books, instruments, languages and what I write.',
  'about.research.title': 'Research interests',
  'about.skills.title': 'Skills',
  'about.listening.title': "What I'm listening to",
  'about.reading.title': "What I'm reading",
  'about.instruments.title': 'Instruments I play',
  'about.languages.title': 'Languages I speak',
  'about.write.title': 'What I write',
  'about.write.cta': 'Écriture',
  'about.level': 'Level {level}',
  'projects.intro':
    'From prosthetics to wearable biosensors and maternal–fetal monitoring, these are the projects where I work on keeping devices affordable and serviceable in low-resource settings.',
  'projects.group.research': 'Research',
  'projects.group.engineering': 'Engineering',
  'projects.group.professional': 'Professional',
  'projects.other': 'Other projects',
  'projects.role': 'Role',
  'projects.dates': 'Dates',
  'projects.org': 'Organization',
  'projects.model.title': '3D model',
  'projects.model.alt': 'Interactive 3D model of the low-cost K3 prosthetic foot. Drag to rotate it and scroll to zoom.',
  'projects.model.hint': 'Drag to rotate · Scroll to zoom',
  'projects.model.soon': '3D model coming soon',
  'projects.model.fullscreen': 'Full screen',
  'projects.tags': 'Topics',
  'projects.view': 'View',
  'projects.back': '← Back to Projects',
  'projects.ecriture.title': 'Écriture',
  'projects.ecriture.intro':
    'Essays in literary analysis and books on the history of France, written in French for my French major.',
  'projects.ecriture.soon': 'The texts will be published here soon.',
  'experience.experience.title': 'Experience',
  'experience.education.title': 'Education',
  'experience.related': 'Related project',
  'experience.cv.download': 'Download CV',
  'experience.cv.soon': 'CV coming soon',
  'experience.cv.contact': 'Contact',
  'soon.text': 'This section is coming soon.',
  'soon.back': '← Back home',
} as const;

export type UiKey = keyof typeof en;

// es y fr quedan parciales: lo que falte cae a inglés.
const es: Partial<Record<UiKey, string>> = {};
const fr: Partial<Record<UiKey, string>> = {};

export const ui: Record<Locale, Partial<Record<UiKey, string>>> = { en, es, fr };
