// A tiny local-only post editor.
//
// While `npm run dev` is running this adds a /write page and a few endpoints under /__write
// that read and save Markdown files in src/content/posts. None of it is included in the
// built site: it exists only on your own machine.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import YAML from 'yaml';

const ID = /^[a-z0-9][a-z0-9-]*$/;
const IMAGE_TYPES = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
};
const MAX_UPLOAD = 40 * 1024 * 1024;

export default function writer() {
  let postsDir;
  let pagesDir;
  let base = '';
  return {
    name: 'local-writer',
    hooks: {
      'astro:config:setup': ({ command, injectRoute, config }) => {
        postsDir = fileURLToPath(new URL('./src/content/posts/', config.root));
        base = config.base.replace(/\/$/, '');
        pagesDir = fileURLToPath(new URL('./src/content/pages/', config.root));
        if (command === 'dev') {
          injectRoute({ pattern: '/write', entrypoint: './src/writer/write.astro' });
        }
      },
      'astro:server:setup': ({ server }) => {
        const endpoint = (req, res) => {
          handle(req, res, postsDir, pagesDir).catch((err) => send(res, err.status ?? 500, { error: err.message }));
        };
        // The dev server may or may not have stripped the base path by the time we see the request.
        server.middlewares.use('/__write', endpoint);
        if (base) server.middlewares.use(`${base}/__write`, endpoint);
      },
    },
  };
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('content-type', 'application/json');
  res.end(JSON.stringify(body));
}

function fail(status, message) {
  return Object.assign(new Error(message), { status });
}

async function readBody(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) throw fail(413, 'That file is too large.');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

const slugify = (text) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

async function exists(file) {
  return fs.access(file).then(
    () => true,
    () => false,
  );
}

async function findPost(postsDir, id) {
  if (!ID.test(id ?? '')) throw fail(400, 'Unknown post.');
  for (const ext of ['.md', '.mdx']) {
    const file = path.join(postsDir, id + ext);
    if (await exists(file)) return file;
  }
  return null;
}

function parse(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!match) return { data: {}, body: source };
  return { data: YAML.parse(match[1]) ?? {}, body: match[2].replace(/^\n+/, '') };
}

async function handle(req, res, postsDir, pagesDir) {
  const url = new URL(req.url, 'http://localhost');
  const host = (req.headers.host ?? '').split(':')[0];
  if (!['localhost', '127.0.0.1', '[::1]'].includes(host)) throw fail(403, 'Local only.');
  // A custom header means other websites cannot trigger a save from your browser.
  if (req.method === 'POST' && req.headers['x-writer'] !== '1') throw fail(403, 'Forbidden.');

  // Load a post for editing
  if (req.method === 'GET' && url.pathname === '/post') {
    const file = await findPost(postsDir, url.searchParams.get('id'));
    if (!file) throw fail(404, 'That post no longer exists.');
    const { data, body } = parse(await fs.readFile(file, 'utf8'));
    return send(res, 200, { id: url.searchParams.get('id'), data, body });
  }

  // Load a standalone page (About) for editing
  if (req.method === 'GET' && url.pathname === '/page') {
    const file = await findPost(pagesDir, url.searchParams.get('id'));
    if (!file) throw fail(404, 'That page does not exist.');
    const { data, body } = parse(await fs.readFile(file, 'utf8'));
    return send(res, 200, { id: url.searchParams.get('id'), data, body });
  }

  // Create or update a post
  if (req.method === 'POST' && url.pathname === '/save') {
    const input = JSON.parse((await readBody(req, 5 * 1024 * 1024)).toString('utf8'));
    const title = String(input.title ?? '').trim();
    if (!title) throw fail(400, 'Give it a title first.');

    // Pages can be edited but not created here; only the title and text change.
    if (input.kind === 'page') {
      const pageFile = await findPost(pagesDir, input.id);
      if (!pageFile) throw fail(404, 'That page does not exist.');
      const current = parse(await fs.readFile(pageFile, 'utf8')).data;
      const text = String(input.body ?? '').trim();
      await fs.writeFile(pageFile, `---\n${YAML.stringify({ ...current, title })}---\n\n${text}\n`);
      return send(res, 200, { id: input.id, draft: false });
    }

    let id = input.id;
    let file;
    let existing = {};
    if (id) {
      file = await findPost(postsDir, id);
      if (!file) throw fail(404, 'That post no longer exists.');
      existing = parse(await fs.readFile(file, 'utf8')).data;
    } else {
      id = slugify(title);
      if (!ID.test(id)) throw fail(400, 'The title needs at least one letter or number.');
      if (await findPost(postsDir, id)) throw fail(409, 'You already have a post with that title.');
      file = path.join(postsDir, `${id}.md`);
    }

    // Keep any extra frontmatter the post already had (a cover image, for example).
    const data = {
      ...existing,
      title,
      description: String(input.description ?? '').trim(),
      date: /^\d{4}-\d{2}-\d{2}$/.test(input.date) ? input.date : new Date().toISOString().slice(0, 10),
      category: String(input.category ?? 'life'),
      tags: Array.isArray(input.tags) ? input.tags.map(String).filter(Boolean) : [],
    };
    if (input.draft) data.draft = true;
    else delete data.draft;

    const body = String(input.body ?? '').trim();
    await fs.mkdir(postsDir, { recursive: true });
    await fs.writeFile(file, `---\n${YAML.stringify(data)}---\n\n${body}\n`);
    return send(res, 200, { id, draft: Boolean(input.draft) });
  }

  // Add an image; it is saved next to the posts and referenced as ./images/<name>
  if (req.method === 'POST' && url.pathname === '/upload') {
    const original = path.basename(url.searchParams.get('name') ?? 'image');
    const ext = path.extname(original).toLowerCase();
    if (!IMAGE_TYPES[ext]) throw fail(400, 'Use a JPG, PNG, WebP, GIF or AVIF image.');
    const base = slugify(path.basename(original, path.extname(original))) || 'image';
    const dir = path.join(postsDir, 'images');
    await fs.mkdir(dir, { recursive: true });
    let name = base + ext;
    for (let n = 2; await exists(path.join(dir, name)); n++) name = `${base}-${n}${ext}`;
    await fs.writeFile(path.join(dir, name), await readBody(req, MAX_UPLOAD));
    return send(res, 200, { path: `./images/${name}` });
  }

  // Serve an uploaded image for the live preview
  if (req.method === 'GET' && url.pathname.startsWith('/images/')) {
    const name = path.basename(decodeURIComponent(url.pathname));
    const type = IMAGE_TYPES[path.extname(name).toLowerCase()];
    const file = path.join(postsDir, 'images', name);
    if (!type || !(await exists(file))) throw fail(404, 'Not found.');
    res.statusCode = 200;
    res.setHeader('content-type', type);
    return res.end(await fs.readFile(file));
  }

  throw fail(404, 'Not found.');
}
