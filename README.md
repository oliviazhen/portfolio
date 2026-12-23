# Olivia Zhen website

Three tabs: Home, Projects, Résumé. The Projects tab starts with three templates; each has a Text view and a Python view. Built with React, TypeScript and Tailwind.

## Update it on GitHub (no installation needed)
**Words**
1. Open the website and add `?edit` to the end of its address. Only you see the Edit button.
2. Choose Edit, click any text to change it, then choose Copy edits.
3. In this repository, open `src/saved-edits.json`, choose the pencil, replace everything with what you copied, and commit.

The website updates itself a minute or two later.

**Pictures**
Pictures added on the page stay in your browser only. To publish one, upload it to the `public` folder, then add a line to `src/saved-edits.json`, using the name of the file:

- Your photo: `"photo": "me.jpg"`
- Project one: `"p1-picture": "project.png"`
- Hobby 1: `"hobby1-picture": "hobby.jpg"`

**Résumé**
Upload the new file to `public` with the name `resume.pdf`. Take your phone number off first, because anyone can open it.

## Work on your own computer
Install Node 22 or later, then run `npm install` and `npm run dev` in this folder. All starting words are in `src/content.ts`, and the colours are at the top of `src/index.css`.
