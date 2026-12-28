/**
 * Everything the website says. Change the words between the quotes.
 * An empty '' is a blank space: you see it while editing, visitors never do.
 */
import me from './me.webp'

export const profile = {
  name: 'Olivia Zhen',
  title: 'Olivia’s world',
  tagline: 'You’ll usually find me at a coffee shop, teaching models to guess how wild the market will get tomorrow. Then I test them on data they’ve never seen, which is when things get interesting. Next up: my computer science honours year in 2027.',
  intro: 'I study Advanced Computing and Commerce at the University of Sydney, majoring in computational data science and finance. One teaches me how to build a model, and the other gives me something worth predicting.',
  photo: me,
  email: 'oliviazhen1@gmail.com',
  linkedin: 'https://linkedin.com/in/oliviazhen/',
  github: '',
}

/** The ID card. The back lists three fun facts: write each one between the quotes, about 60 characters or fewer. */
export const tag = {
  role: 'Data Science & Finance',
  place: 'University of Sydney',
  strip: 'Student',
  backTitle: 'Three fun facts',
  facts: ['Best meal across 4 countries: a late-night meat patty in rural Guangzhou, the night before we flew out.', 'My coffee order: a cappuccino from BHB.', 'The yoga pose I’m working on: Adho Mukha Vrksasana.'],
}

/** The projects on the laptop, in order. `page` and `code` are full web addresses. */
export const projects = [
  { name: 'Guidance check', kind: 'Independent project', asks: 'How far should you trust a company’s profit forecast?', found: 'I followed ten ASX companies through FY26. All ten results landed in the last range the company gave, but only eight in its first. I made this one for my own interest.', page: 'https://oliviazhen.github.io/guidance-check/', code: 'https://github.com/oliviazhen/guidance-check' },
]

/** The café at the end of Home. */
export const desk = {
  title: 'Pull up a chair',
  tags: { laptop: 'My project', coffee: 'My favourite spots', phone: 'Contact me' },
}

/** The tech stack on the laptop's home screen. Only what the résumé names, plus Microsoft Office. */
export const tools = {
  title: 'My tech stack',
  groups: [
    { name: 'languages', list: ['Python', 'Java', 'HTML'] },
    { name: 'dashboards', list: ['Shiny'] },
    { name: 'office', list: ['Excel', 'PowerPoint', 'Word'] },
  ],
}

/** Go here for coffee. `at` is [latitude, longitude], which you can copy by right-clicking a place in Google Maps. */
export const cafes = [
  { name: 'The café at BHB', suburb: 'Darlington', note: 'The cappuccino I stay loyal to, in the Belinda Hutchinson Building at uni.', at: [-33.8921, 151.1909] },
  { name: 'The Wedge', suburb: 'Glebe', note: 'Long, narrow and full of light, and made for watching Glebe Point Road go by.', at: [-33.8829, 151.1915] },
  { name: 'Edition Roasters', suburb: 'Haymarket', note: 'Japanese calm meets Nordic restraint, with coffee roasted in-house.', at: [-33.8785, 151.2012] },
  { name: 'Toby’s Estate', suburb: 'Chippendale', note: 'The flagship on City Road, where the roastery sits just behind the glass.', at: [-33.8859, 151.1944] },
]

/** The Résumé tab draws public/resume.pdf. Replace that one file to update it. */
export const resumePdf = 'resume.pdf'

/** The Edit button and empty spaces show in Claude, while you work on your computer, and when you add ?edit to the website's address. Visitors never see them. */
export const canEdit = window.self !== window.top || location.hostname === 'localhost' || new URLSearchParams(location.search).has('edit')
