import { openDB } from 'idb';

const DB_NAME = 'SermonAnalysisDB';
const DB_VERSION = 1;

let dbPromise = null;

/**
 * Initialize the IndexedDB database
 */
export async function initializeDatabase() {
  if (dbPromise) return dbPromise;

  dbPromise = openDB(DB_NAME, DB_VERSION, {
    upgrade(db, oldVersion, newVersion, transaction) {
      // Verses store for Bible data
      if (!db.objectStoreNames.contains('verses')) {
        const versesStore = db.createObjectStore('verses', { keyPath: 'id' });
        versesStore.createIndex('book', 'book', { unique: false });
        versesStore.createIndex('bookChapter', ['book', 'chapter'], { unique: false });
        versesStore.createIndex('reference', 'reference', { unique: true });
      }

      // Sermons store for analyzed sermons
      if (!db.objectStoreNames.contains('sermons')) {
        const sermonsStore = db.createObjectStore('sermons', { keyPath: 'id' });
        sermonsStore.createIndex('date', 'date', { unique: false });
        sermonsStore.createIndex('title', 'title', { unique: false });
      }

      // Settings store
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }

      // Bible metadata store
      if (!db.objectStoreNames.contains('bibleMetadata')) {
        db.createObjectStore('bibleMetadata', { keyPath: 'key' });
      }
    }
  });

  return dbPromise;
}

/**
 * Get the database instance
 */
async function getDB() {
  if (!dbPromise) {
    await initializeDatabase();
  }
  return dbPromise;
}

// ============ BIBLE VERSES ============

/**
 * Save a batch of Bible verses
 */
export async function saveVerses(verses) {
  const db = await getDB();
  const tx = db.transaction('verses', 'readwrite');
  const store = tx.objectStore('verses');

  for (const verse of verses) {
    await store.put(verse);
  }

  await tx.done;
}

/**
 * Get a specific verse by reference (e.g., "Genesis 1:1")
 */
export async function getVerse(reference) {
  const db = await getDB();
  return db.getFromIndex('verses', 'reference', reference);
}

/**
 * Get all verses for a specific chapter
 */
export async function getChapter(book, chapter) {
  const db = await getDB();
  const tx = db.transaction('verses', 'readonly');
  const index = tx.objectStore('verses').index('bookChapter');
  return index.getAll([book, chapter]);
}

/**
 * Get verses for a passage (e.g., "John 3:16-18")
 */
export async function getPassage(book, chapter, startVerse, endVerse = startVerse) {
  const db = await getDB();
  const tx = db.transaction('verses', 'readonly');
  const store = tx.objectStore('verses');

  const verses = [];
  for (let v = startVerse; v <= endVerse; v++) {
    const id = `${book}-${chapter}-${v}`;
    const verse = await store.get(id);
    if (verse) {
      verses.push(verse);
    }
  }

  return verses;
}

/**
 * Search verses by text content
 */
export async function searchVerses(query, limit = 50) {
  const db = await getDB();
  const tx = db.transaction('verses', 'readonly');
  const store = tx.objectStore('verses');

  const results = [];
  const lowerQuery = query.toLowerCase();

  let cursor = await store.openCursor();
  while (cursor && results.length < limit) {
    if (cursor.value.text.toLowerCase().includes(lowerQuery)) {
      results.push(cursor.value);
    }
    cursor = await cursor.continue();
  }

  return results;
}

/**
 * Check if Bible data is loaded
 */
export async function isBibleLoaded() {
  const db = await getDB();
  const count = await db.count('verses');
  return count > 0;
}

/**
 * Get Bible metadata
 */
export async function getBibleMetadata() {
  const db = await getDB();
  return db.get('bibleMetadata', 'info');
}

/**
 * Save Bible metadata
 */
export async function saveBibleMetadata(metadata) {
  const db = await getDB();
  return db.put('bibleMetadata', { key: 'info', ...metadata });
}

/**
 * Get verse count
 */
export async function getVerseCount() {
  const db = await getDB();
  return db.count('verses');
}

// ============ SERMONS ============

/**
 * Save a sermon analysis
 */
export async function saveSermon(sermon) {
  const db = await getDB();
  const sermonData = {
    ...sermon,
    id: sermon.id || Date.now().toString(),
    date: sermon.date || new Date().toISOString()
  };
  await db.put('sermons', sermonData);
  return sermonData;
}

/**
 * Get all saved sermons
 */
export async function getAllSermons() {
  const db = await getDB();
  const sermons = await db.getAll('sermons');
  // Sort by date descending
  return sermons.sort((a, b) => new Date(b.date) - new Date(a.date));
}

/**
 * Get a specific sermon by ID
 */
export async function getSermon(id) {
  const db = await getDB();
  return db.get('sermons', id);
}

/**
 * Delete a sermon
 */
export async function deleteSermon(id) {
  const db = await getDB();
  return db.delete('sermons', id);
}

/**
 * Search sermons by title or content
 */
export async function searchSermons(query) {
  const db = await getDB();
  const allSermons = await db.getAll('sermons');
  const lowerQuery = query.toLowerCase();

  return allSermons.filter(sermon =>
    sermon.title?.toLowerCase().includes(lowerQuery) ||
    sermon.transcript?.toLowerCase().includes(lowerQuery)
  );
}

// ============ SETTINGS ============

/**
 * Get a setting value
 */
export async function getSetting(key) {
  const db = await getDB();
  const setting = await db.get('settings', key);
  return setting?.value;
}

/**
 * Save a setting
 */
export async function saveSetting(key, value) {
  const db = await getDB();
  return db.put('settings', { key, value });
}

/**
 * Get all settings
 */
export async function getAllSettings() {
  const db = await getDB();
  const settings = await db.getAll('settings');
  return settings.reduce((acc, { key, value }) => {
    acc[key] = value;
    return acc;
  }, {});
}

// ============ UTILITY ============

/**
 * Clear all data (for debugging/reset)
 */
export async function clearAllData() {
  const db = await getDB();
  await db.clear('verses');
  await db.clear('sermons');
  await db.clear('settings');
  await db.clear('bibleMetadata');
}

/**
 * Export all sermon data as JSON
 */
export async function exportSermons() {
  const sermons = await getAllSermons();
  return JSON.stringify(sermons, null, 2);
}

/**
 * Import sermon data from JSON
 */
export async function importSermons(jsonData) {
  const sermons = JSON.parse(jsonData);
  const db = await getDB();
  const tx = db.transaction('sermons', 'readwrite');

  for (const sermon of sermons) {
    await tx.store.put(sermon);
  }

  await tx.done;
  return sermons.length;
}
