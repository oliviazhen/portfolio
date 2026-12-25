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

/** The bouncing ID card. The back lists three fun facts: write each one between the quotes, about 60 characters or fewer. */
export const tag = {
  role: 'Data Science & Finance',
  place: 'University of Sydney',
  strip: 'Student',
  backTitle: 'Three fun facts',
  facts: ['Best meal across 4 countries: a late-night meat patty in rural Guangzhou, the night before we flew out.', 'My coffee order: a cappuccino from BHB.', 'The yoga pose I’m working on: Adho Mukha Vrksasana.'],
}

/** Every project the laptop can show. `featured`, further down, picks which ones it does. */
export const browser = {
  github: {
    user: 'oliviazhen',
    url: 'https://github.com/oliviazhen',
    code: 'https://github.com/oliviazhen/outreach/tree/main',
    pages: 'https://oliviazhen.github.io/outreach',
    about: 'I build models around questions an industry cares about. Open a folder to see them.',
    folders: [
      { name: 'Artificial intelligence', projects: [
        { name: 'Second Look', path: 'artificial-intelligence/second-look', text: 'Checks an AI’s answers against their source, and shows a manager which ones to read first.', asks: 'Which AI answers should a person check first?', found: 'Reading the riskiest 30% found 74% of the mistakes, against 64% when reading the longest answers first. It was a small test, with 39 mistakes.', page: 'artificial-intelligence/second-look/docs/' },
        { name: 'Shared Judgement', path: 'artificial-intelligence/shared-judgement', text: 'Looks at three problems when many small banks share one AI, and tests a fix for each.', asks: 'When should an AI shared by many banks ask a person?', found: 'After 100 decisions it handled 56% of cases itself with about 5% wrong, against 13% when copying other banks. The banks were simulated.', page: 'artificial-intelligence/shared-judgement/docs/' },
      ] },
      { name: 'Trading', projects: [
        { name: 'ASX 200 pre-open sheet', path: 'trading/asx-pre-open', text: 'Uses the overnight US session to forecast the ASX’s move that day.', asks: 'What does the overnight US session mean for the ASX?', found: 'It called the direction right on 67% of days, and on 84% of its strong calls.', page: 'trading/asx-pre-open/docs/' },
        { name: 'Kospi volatility', path: 'trading/kospi-volatility', text: 'Tests whether Kospi 200 options price volatility correctly.', asks: 'Do Kospi 200 options price volatility correctly?', found: 'When the expected gap is above 0.5%, it gets the opening direction right 85% of the time.', page: 'trading/kospi-volatility/docs/' },
        { name: 'Hang Seng volatility', path: 'trading/hang-seng-volatility', text: 'Tests whether the premium from selling options can be forecast.', asks: 'Can the reward for selling options be forecast?', found: 'Trying to time it did worse than always selling, with a Sharpe ratio of 0.52 against 0.64 before costs.', page: 'trading/hang-seng-volatility/' },
        { name: 'NZ electricity prices', path: 'trading/nz-electricity', text: 'Measures when New Zealand’s two reference power prices split apart.', asks: 'When do New Zealand’s two reference prices split apart?', found: 'It measures the gap between them and tests warning signs of stress.', page: '' },
        { name: 'US ETFs on the ASX', path: '', text: '', asks: 'How far do Australian-listed US funds drift while the US market is closed?', found: 'For IVV, the usual gap at the open was 0.38% against the last close, but only 0.15% against my estimate of fair value.', page: '' },
      ] },
      { name: 'Fintech', projects: [
        { name: 'Battery rebate forecast', path: 'fintech/battery-rebate', text: 'Forecasts how the April 2027 rebate cut will affect home battery installs.', asks: 'What will the April 2027 rebate cut do to battery installs?', found: 'It forecasts a rush before the cut, then a dip.', page: 'fintech/battery-rebate/docs/' },
        { name: 'SME index', path: 'fintech/sme-index', text: 'Separates real change in a small-business index from calendar effects.', asks: 'How much of each month’s move is real?', found: 'About 75% of the variation in monthly moves is just the calendar.', page: 'fintech/sme-index/docs/' },
      ] },
      { name: 'Investment management', projects: [
        { name: 'Bond mispricing', path: 'investment-management/bond-mispricing', text: 'Tests three checks for whether a government bond that looks cheap really is.', asks: 'Can you trust a bond that looks cheap?', found: 'The signal is real, but smaller than the cost of trading it.', page: 'investment-management/bond-mispricing/docs/' },
        { name: 'State bonds', path: 'investment-management/state-bonds', text: 'Tries the same rules on 215 state government bonds.', asks: 'Do the same checks work on state bonds?', found: 'Agreement between four models helped even more here.', page: 'investment-management/state-bonds/docs/' },
        { name: 'Signal health', path: 'investment-management/signal-health', text: 'Follows 203 published share-picking signals to see which ones last.', asks: 'Which published signals keep working?', found: 'On average they keep 42% of their return after publication.', page: 'investment-management/signal-health/docs/' },
        { name: 'Factor crowding', path: 'investment-management/factor-crowding', text: 'Tests whether signals moving together have warned of losses.', asks: 'Does crowding warn of losses?', found: 'It came before bigger swings, but not lower returns.', page: 'investment-management/factor-crowding/docs/' },
        { name: 'Red flags', path: 'investment-management/red-flags', text: 'Tests sixteen accounting warning signs on Australian companies.', asks: 'Which accounting warning signs work?', found: 'All sixteen together had less than half the risk of a typical one.', page: 'investment-management/red-flags/docs/' },
        { name: 'Trend speed', path: 'investment-management/trend-speed', text: 'Compares five trend-following speeds across 12 markets.', asks: 'Which trend speeds drove the 2024–25 losses?', found: 'Slow trends lost the most, then led the recovery.', page: 'investment-management/trend-speed/docs/' },
      ] },
      { name: 'University and clubs', projects: [
        { name: 'Realised volatility', path: '', text: '', asks: 'Can signals from ETFs improve next-day volatility forecasts for single stocks?', found: 'For our capstone, my team compared 8 types of model with simple baselines, then built a Shiny dashboard so risk managers could use the final one.', page: '' },
        { name: 'Stock profiler', path: '', text: '', asks: 'How has a stock really performed?', found: 'A Python tool I built at Carillon Capital. It estimates any stock’s returns, alpha and market beta.', page: '' },
      ] },
    ],
  },
}

/** The café at the end of Home. */
export const desk = {
  title: 'Pull up a chair',
  tags: { laptop: 'My projects', coffee: 'My favourite spots', phone: 'Contact me' },
}

/** The folders on the laptop, in order. Any project name from the list above works here. */
export const featured = ['Shared Judgement', 'Bond mispricing', 'ASX 200 pre-open sheet', 'Kospi volatility', 'Red flags']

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
