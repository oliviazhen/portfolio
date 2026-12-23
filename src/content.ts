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

/** The placeholder role on Home. Replace it when you know what's next. */
export const now = {
  title: 'Future role (TBD)',
  org: 'Organisation TBD',
  dates: 'Dates TBD',
  text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.',
}

/** Hobbies on Home. Replace the filler text. Clear a name to hide that hobby from visitors. */
export const hobbies = [
  { name: 'Hobby one (TBD)', text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.', picture: '' },
  { name: 'Hobby two (TBD)', text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.', picture: '' },
  { name: 'Hobby three (TBD)', text: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.', picture: '' },
]

/** The Projects tab. Each project is a template: replace the filler text, the Python, or both. Copy a block to add another. */
const filler = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.'
const points = ['Lorem ipsum dolor sit amet, consectetur adipiscing elit', 'Sed do eiusmod tempor incididunt ut labore', 'Ut enim ad minim veniam, quis nostrud exercitation']
const python = (name: string) => `# ${name} (TBD)
# Replace this template with your own Python.
import pandas as pd


def load_data(path):
    """Load the data this project uses."""
    return pd.read_csv(path)


def main():
    data = load_data("your_file.csv")
    print(data.head())


if __name__ == "__main__":
    main()`
export const projects = [
  { name: 'Project one (TBD)', date: 'Dates TBD', text: filler, did: points, stack: 'Tools TBD', python: python('Project one') },
  { name: 'Project two (TBD)', date: 'Dates TBD', text: filler, did: points, stack: 'Tools TBD', python: python('Project two') },
  { name: 'Project three (TBD)', date: 'Dates TBD', text: filler, did: points, stack: 'Tools TBD', python: python('Project three') },
]
/** What "Add another project" starts with. */
export const blankProject = { name: 'New project (TBD)', date: 'Dates TBD', text: filler, did: points, stack: 'Tools TBD', python: python('New project') }

/** The Résumé tab draws public/resume.pdf. Replace that one file to update it. */
export const resumePdf = 'resume.pdf'

/** The Edit button and empty hobby spaces show in Claude, while you work on your computer, and when you add ?edit to the website's address. Visitors never see them. */
export const canEdit = window.self !== window.top || location.hostname === 'localhost' || new URLSearchParams(location.search).has('edit')
