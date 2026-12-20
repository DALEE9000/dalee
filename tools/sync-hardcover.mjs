// Build a static shelf off the request path. Production uses the deployment's
// existing server credential. A failed fetch leaves the reviewed data in place.
import fs from 'node:fs';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import sharp from 'sharp';

const deploy = process.argv.includes('--deploy');
const check = process.argv.includes('--check');
if (deploy && process.env.VERCEL_ENV !== 'production') process.exit(0);
if (!deploy && fs.existsSync('.env.local')) process.loadEnvFile('.env.local');
const token = process.env.HARDCOVER_API_KEY;
const shelf = 'public/shelf';
const coverOrigin = 'https://assets.hardcover.app';
const fields = `edition { image { url } }
  book { id title release_date pages slug image { url } description
    contributions { contribution author { name } } }`;

async function query(selection) {
  await wait(1050);
  const response = await fetch('https://api.hardcover.app/v1/graphql', {
    method: 'POST', redirect: 'error', signal: AbortSignal.timeout(20000),
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify({query: '{ me { id ' + selection + ' } }'}),
  });
  if (!response.ok) throw Error('Hardcover HTTP ' + response.status);
  const { data, errors } = await response.json();
  if (errors?.length || data?.me?.[0]?.id !== 34855) throw Error('Unexpected Hardcover response or account');
  return data.me[0];
}

async function pages(field, limit, selection) {
  const out = [];
  for (;;) {
    const page = (await query(`${field}(limit:${limit},offset:${out.length},order_by:{id:asc}) { id ${selection} }`))[field];
    if (!page.length) break;
    if (out.length && page[0].id <= out.at(-1).id) throw Error('Repeated page of ' + field);
    out.push(...page);
    if (page.length < limit) break;
  }
  return out;
}

function source(url) {
  if (!url) return null;
  const u = new URL(url);
  return u.origin === coverOrigin ? u.pathname.slice(1) : null;
}

async function thumbnail(sources) {
  for (const src of sources) {
    try {
      const r = await fetch(coverOrigin + '/' + src, {redirect:'error', signal:AbortSignal.timeout(5000)});
      if (!r.ok) continue;
      return await sharp(Buffer.from(await r.arrayBuffer()), {limitInputPixels:24000000})
        .resize({width:296,height:520,fit:'inside',withoutEnlargement:true})
        .webp({quality:82}).toBuffer();
    } catch { /* Try the next edition. */ }
  }
}

async function sync() {
  if (!token) throw Error('HARDCOVER_API_KEY is unavailable');
  const read = file => JSON.parse(fs.readFileSync(path.join(shelf,file),'utf8'));
  const [oldLists, oldBooks] = read('books-v2.json');
  const old = Array.from({length:64},(_,i)=>read('details/'+i+'.json'));
  const users = await pages('user_books', 500, 'status_id last_read_date ' + fields);
  // Sort before building the snapshot so no personal reading dates need to
  // ship to browsers. Filtering and paging preserve this same order.
  const rank = [3, 2, 1, 0];
  users.sort((a, b) => {
    const group = (rank[a.status_id] ?? 3) - (rank[b.status_id] ?? 3);
    if (group || a.status_id !== 3) return group;
    return (b.last_read_date || '').localeCompare(a.last_read_date || '') ||
      a.book.title.localeCompare(b.book.title, 'en') || a.book.id - b.book.id;
  });
  const lists = await pages('lists', 20, `name books_count list_books(order_by:{id:asc}) { ${fields} }`);
  lists.sort((a,b)=>a.name.localeCompare(b.name, 'en'));
  const books = new Map();
  function add({book, edition, status_id}, list) {
    if (!Number.isSafeInteger(book?.id) || !book.title) throw Error('Missing book');
    const id = book.id;
    if (!books.has(id)) {
      const authors = book.contributions.filter(c=>c.contribution === 'Author');
      const names = (authors.length ? authors : book.contributions.slice(0,2)).map(c=>c.author?.name).filter(Boolean);
      const row = [id, book.title, [...new Set(names)].join(', '), book.release_date?.slice(0,4)||'',
        book.pages||0, status_id||0, [], 0, book.slug];
      books.set(id,{row, description:book.description?.trim(), editions:new Set(), image:source(book.image?.url)});
    }
    const entry = books.get(id);
    entry.editions.add(source(edition?.image?.url));
    if (list !== undefined && !entry.row[6].includes(list)) entry.row[6].push(list);
  }
  for (const item of users) add(item);
  lists.forEach((list,i)=>{
    if (list.books_count !== list.list_books.length) throw Error('Incomplete list ' + list.id);
    for (const item of list.list_books) add(item,i);
  });
  if (books.size < oldBooks.length*.9 || lists.length < oldLists.length*.9) {
    throw Error('Incomplete catalog. Keeping previous edition');
  }

  const details = old.map(()=>({}));
  const files = new Map();
  let missing = 0, descriptions = 0;
  for (const [id,entry] of books) {
    const sources = [...new Set([...entry.editions,entry.image].filter(Boolean))];
    const prior = old[id%64][id];
    const text = entry.description || prior?.[0] || '';
    if (text) descriptions++;
    details[id%64][id]=[text,sources];
    if (!sources.length) continue;
    const file = id + '.webp';
    if (fs.existsSync(path.join(shelf,file)) && prior?.[1]?.[0] === sources[0]) {
      entry.row[7]=1;
    } else {
      missing++;
      // Bound deployment time if a large import needs new covers. The shelf
      // can also display a real Hardcover image by its relative asset path.
      const data = !check && (!deploy || missing<=8) && await thumbnail(sources);
      if (data) files.set(file,data);
      entry.row[7]=data ? 1 : sources;
    }
  }
  console.log(books.size,'books,',lists.length,'lists,',descriptions,'descriptions,',missing,'cover updates');
  if (check) return;
  details.forEach((data,i)=>files.set('details/'+i+'.json', JSON.stringify(data)));
  files.set('books-v2.json',JSON.stringify([lists.map(l=>l.name), Array.from(books.values(),b=>b.row)]));
  for (const [file,content] of files) fs.writeFileSync(path.join(shelf,file),content);
}

sync().catch(error=>{
  console.warn('Hardcover sync:',error.message);
  if (!deploy) process.exitCode=1;
});
