#!/usr/bin/env node
// Start a new post:  npm run new -- "My post title"
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const title = process.argv.slice(2).join(' ').trim();
if (!title) {
  console.error('Usage: npm run new -- "My post title"');
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const slug = title
  .toLowerCase()
  .normalize('NFKD')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '');
const file = join('src', 'content', 'posts', `${slug}.md`);

if (existsSync(file)) {
  console.error(`Already exists: ${file}`);
  process.exit(1);
}

writeFileSync(
  file,
  `---
title: ${JSON.stringify(title)}
description: ""
date: ${today}
category: life   # career | learning | gamedev | games | watching | reading | photography | cooking | finds | life
tags: []
draft: true      # remove this line (or set to false) to publish
---

Write here.
`,
);
console.log(`Created ${file}`);
