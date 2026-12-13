#!/usr/bin/env node
import { readFile } from 'fs/promises';
import { resolve } from 'path';

const BASE_URL = process.env.SNACK_QUEST_BASE_URL || 'http://127.0.0.1:3100';
const SNACKS_PATH = resolve('src/data/snacks.json');
const IMAGES_PATH = resolve('public/images');

const results = [];
let allPassed = true;

function record(pass, message) {
  results.push(`${pass ? 'PASS' : 'FAIL'}: ${message}`);
  if (!pass) allPassed = false;
}

function normalizeHtml(html) {
  return html
    .replace(/&middot;/g, '·')
    .replace(/&#xB7;/g, '·')
    .replace(/&#183;/g, '·')
    .replace(/&nbsp;/g, ' ');
}

function fetchWithTimeout(url, options = {}, timeoutMs = 10000) {
  return fetch(url, {
    ...options,
    signal: AbortSignal.timeout(timeoutMs),
  });
}

async function checkData(snacks) {
  if (!Array.isArray(snacks) || snacks.length !== 9) {
    record(false, `snacks.json must contain exactly 9 items (found ${Array.isArray(snacks) ? snacks.length : 'not an array'})`);
    return;
  }
  record(true, 'snacks.json has exactly 9 items');

  const counts = { savory: 0, sweet: 0, drinks: 0 };
  let countsOk = true;
  for (const item of snacks) {
    if (item && counts[item.category] !== undefined) {
      counts[item.category]++;
    } else {
      record(false, `unknown category "${item?.category}" for snack ${item?.id}`);
      countsOk = false;
    }
  }
  if (countsOk && counts.savory === 3 && counts.sweet === 3 && counts.drinks === 3) {
    record(true, 'exactly 3 items per category (savory:3, sweet:3, drinks:3)');
  } else {
    record(false, `category counts are savory:${counts.savory}, sweet:${counts.sweet}, drinks:${counts.drinks} (expected 3,3,3)`);
  }

  const ids = snacks.map(i => i.id);
  if (new Set(ids).size === 9) {
    record(true, 'all 9 snacks have unique IDs');
  } else {
    record(false, 'duplicate IDs found in snacks.json');
  }

  for (const item of snacks) {
    let fieldsOk = true;
    for (const f of ['name', 'description', 'tags', 'image', 'alt']) {
      if (!(f in item)) {
        record(false, `snack ${item.id} missing required field "${f}"`);
        fieldsOk = false;
      }
    }
    if (!Array.isArray(item.tags) || item.tags.length < 1) {
      record(false, `snack ${item.id} must have tags array with >=1 element`);
      fieldsOk = false;
    }
    if (typeof item.image !== 'string' || !/^\/images\/[^\/]+\.jpg$/.test(item.image)) {
      record(false, `snack ${item.id} has invalid image path "${item.image}"`);
      continue;
    }
    const rel = item.image.replace(/^\/images\//, '');
    const filePath = resolve(IMAGES_PATH, rel);
    try {
      const buf = await readFile(filePath);
      if (buf.length <= 15000) {
        record(false, `${item.image} size ${buf.length} must be > 15000 bytes`);
      } else {
        record(true, `${item.image} size ${buf.length} > 15000 bytes`);
      }
      if (buf[0] !== 0xff || buf[1] !== 0xd8) {
        record(false, `${item.image} missing JPEG magic bytes (FFD8)`);
      } else if (buf[buf.length - 2] !== 0xff || buf[buf.length - 1] !== 0xd9) {
        record(false, `${item.image} missing JPEG magic bytes (FFD9)`);
      } else {
        record(true, `${item.image} has valid JPEG magic bytes (FFD8 ... FFD9)`);
      }
    } catch (e) {
      record(false, `image file ${filePath} not found for ${item.name}`);
    }
  }
}

async function checkHttp(snacks) {
  // GET /get
  try {
    const resp = await fetchWithTimeout(`${BASE_URL}/get`);
    if (!resp.ok) {
      record(false, `GET /get returned status ${resp.status}, expected 200`);
    } else {
      const data = await resp.json();
      if (data.total !== 9 || data.counts?.all !== 9 || data.counts?.savory !== 3 || data.counts?.sweet !== 3 || data.counts?.drinks !== 3) {
        record(false, `GET /get payload malformed: total=${data.total}, counts=${JSON.stringify(data.counts)}`);
      } else {
        record(true, 'GET /get returns 200 with counts {all:9, savory:3, sweet:3, drinks:3} and total 9');
      }
    }
  } catch (e) {
    record(false, `GET /get failed: ${e.message}`);
  }

  // category filters
  for (const cat of ['savory', 'sweet', 'drinks']) {
    try {
      const resp = await fetchWithTimeout(`${BASE_URL}/get?category=${cat}`);
      if (!resp.ok) {
        record(false, `GET /get?category=${cat} returned status ${resp.status}, expected 200`);
      } else {
        const data = await resp.json();
        if (data.total !== 3 || !Array.isArray(data.items) || data.items.length !== 3 || !data.items.every(i => i.category === cat)) {
          record(false, `GET /get?category=${cat} total=${data.total}, items=${data.items?.length}, expected 3 items all category "${cat}"`);
        } else {
          record(true, `GET /get?category=${cat} returns 200 with 3 items, all matching category "${cat}"`);
        }
      }
    } catch (e) {
      record(false, `GET /get?category=${cat} failed: ${e.message}`);
    }
  }

  // invalid category
  try {
    const resp = await fetchWithTimeout(`${BASE_URL}/get?category=bogus`);
    if (resp.status !== 400) {
      record(false, `GET /get?category=bogus returned status ${resp.status}, expected 400`);
    } else {
      const data = await resp.json();
      if (data && typeof data.error === 'string' && data.error.length > 0) {
        record(true, 'GET /get?category=bogus returns 400 with error field');
      } else {
        record(false, 'GET /get?category=bogus returns 400 but no error field in JSON body');
      }
    }
  } catch (e) {
    record(false, `GET /get?category=bogus failed: ${e.message}`);
  }

  // GET /
  try {
    const resp = await fetchWithTimeout(`${BASE_URL}/`, { headers: { 'Accept': 'text/html' } });
    if (!resp.ok) {
      record(false, `GET / returned status ${resp.status}, expected 200`);
    } else {
      const html = normalizeHtml(await resp.text());
      let ok = true;
      let namesFound = 0;
      for (const item of snacks) {
        if (html.includes(item.name)) {
          namesFound++;
        } else {
          record(false, `GET / HTML missing snack name "${item.name}"`);
          ok = false;
        }
      }
      if (namesFound === 9) {
        record(true, 'GET / HTML contains all 9 snack names');
      }
      if (html.includes('Surprise me')) {
        record(true, 'GET / HTML contains "Surprise me"');
      } else {
        record(false, 'GET / HTML missing "Surprise me"');
        ok = false;
      }
      for (const p of ['All · 9', 'Savory · 3', 'Sweet · 3', 'Drinks · 3']) {
        if (html.includes(p)) {
          record(true, `GET / HTML contains pill text "${p}"`);
        } else {
          record(false, `GET / HTML missing pill text "${p}"`);
          ok = false;
        }
      }
      const imgSrcs = [...html.matchAll(/src="(\/images\/[^"]+\.jpg)"/g)].map(m => m[1]);
      if (imgSrcs.length === 9 && new Set(imgSrcs).size === 9) {
        record(true, 'GET / HTML contains 9 distinct /images/*.jpg srcs');
      } else {
        record(false, `GET / HTML contains ${imgSrcs.length} image srcs (distinct: ${new Set(imgSrcs).size})`);
      }
    }
  } catch (e) {
    record(false, `GET / failed: ${e.message}`);
  }

  // GET each image
  for (const item of snacks) {
    try {
      const resp = await fetchWithTimeout(`${BASE_URL}${item.image}`);
      if (!resp.ok) {
        record(false, `GET ${item.image} returned status ${resp.status}, expected 200`);
      } else if (resp.headers.get('content-type') !== 'image/jpeg') {
        record(false, `GET ${item.image} content-type ${resp.headers.get('content-type')}, expected image/jpeg`);
      } else {
        record(true, `GET ${item.image} returns 200 with content-type image/jpeg`);
      }
    } catch (e) {
      record(false, `GET ${item.image} failed: ${e.message}`);
    }
  }
}

async function main() {
  let snacks = [];
  try {
    const content = await readFile(SNACKS_PATH, 'utf8');
    snacks = JSON.parse(content);
  } catch (e) {
    record(false, `could not read/parse ${SNACKS_PATH}: ${e.message}`);
  }
  await checkData(snacks);
  await checkHttp(snacks);
  console.log(results.join('\n'));
  if (allPassed) {
    console.log('✅ ALL CHECKS PASSED');
    process.exit(0);
  } else {
    console.log('❌ SOME CHECKS FAILED');
    process.exit(1);
  }
}

main().catch(e => {
  console.error(`UNEXPECTED ERROR: ${e.message}`);
  process.exit(1);
});
