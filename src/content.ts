/**
 * Everything the website says. Change the words between the quotes.
 * An empty '' is a blank space: you see it while editing, visitors never do.
 */
export const profile = {
  name: 'Olivia Zhen',
  tagline: 'I’m preparing for my computer science honours year in 2027 by building models that forecast market volatility, then testing them on data they’ve never seen.',
  intro: 'I study computational data science and finance at the University of Sydney, and finish in December 2027.',
  looking: 'I’m interested in graduate roles in computer science and related fields.',
  photo: '',
  email: 'oliviazhen1@gmail.com',
  linkedin: 'https://linkedin.com/in/oliviazhen/',
  github: '',
}

/** What I do, in three short parts. */
export const strengths = [
  { id: 'modelling', name: 'Modelling', text: 'I forecast volatility and compare each model with simple baselines, using data it hasn’t seen.' },
  { id: 'building', name: 'Building', text: 'I turn models into tools people can use, such as a dashboard for risk managers and a Python stock profiler.' },
  { id: 'communicating', name: 'Communicating', text: 'I’ve presented to an investment team, led four consultants, and taught maths, English and coding.' },
]

/** The one role shown on Home. While the text starts with 'Lorem', the public site hides it. */
export const now = {
  title: 'Role title',
  org: 'Organisation',
  dates: 'Start to end',
  text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
}

/** Hobbies on Home. Leave a name blank to keep it as an empty space; visitors only see the ones you name. */
export const hobbies = [
  { name: '', text: '', picture: '' },
  { name: '', text: '', picture: '' },
  { name: '', text: '', picture: '' },
]

/** How many project spaces to start with. Add more from the Projects tab. */
export const projectSpaces = 6

/** The Résumé tab draws public/resume.pdf. Replace that one file to update it. */
export const resumePdf = 'resume.pdf'

/** The Edit button and empty spaces show in Claude, while you work on your computer, and when you add ?edit to the website's address. Visitors never see them. */
export const canEdit = window.self !== window.top || location.hostname === 'localhost' || new URLSearchParams(location.search).has('edit')
