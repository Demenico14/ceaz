# Notes for Claude

## Commits

- Never add a `Co-Authored-By:` trailer (or any other co-author line) to commit messages.
  Vercel's Hobby plan blocks deploys of this private repo when a commit has a second
  author, so `main` would stop deploying.
