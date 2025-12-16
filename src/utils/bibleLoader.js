import { saveVerses, saveBibleMetadata, isBibleLoaded, getVerseCount } from './database';

// World English Bible - Public Domain
// Book order and chapters count for validation
const BIBLE_BOOKS = [
  { name: 'Genesis', abbr: 'Gen', chapters: 50 },
  { name: 'Exodus', abbr: 'Exo', chapters: 40 },
  { name: 'Leviticus', abbr: 'Lev', chapters: 27 },
  { name: 'Numbers', abbr: 'Num', chapters: 36 },
  { name: 'Deuteronomy', abbr: 'Deu', chapters: 34 },
  { name: 'Joshua', abbr: 'Jos', chapters: 24 },
  { name: 'Judges', abbr: 'Jdg', chapters: 21 },
  { name: 'Ruth', abbr: 'Rut', chapters: 4 },
  { name: '1 Samuel', abbr: '1Sa', chapters: 31 },
  { name: '2 Samuel', abbr: '2Sa', chapters: 24 },
  { name: '1 Kings', abbr: '1Ki', chapters: 22 },
  { name: '2 Kings', abbr: '2Ki', chapters: 25 },
  { name: '1 Chronicles', abbr: '1Ch', chapters: 29 },
  { name: '2 Chronicles', abbr: '2Ch', chapters: 36 },
  { name: 'Ezra', abbr: 'Ezr', chapters: 10 },
  { name: 'Nehemiah', abbr: 'Neh', chapters: 13 },
  { name: 'Esther', abbr: 'Est', chapters: 10 },
  { name: 'Job', abbr: 'Job', chapters: 42 },
  { name: 'Psalms', abbr: 'Psa', chapters: 150 },
  { name: 'Proverbs', abbr: 'Pro', chapters: 31 },
  { name: 'Ecclesiastes', abbr: 'Ecc', chapters: 12 },
  { name: 'Song of Solomon', abbr: 'Son', chapters: 8 },
  { name: 'Isaiah', abbr: 'Isa', chapters: 66 },
  { name: 'Jeremiah', abbr: 'Jer', chapters: 52 },
  { name: 'Lamentations', abbr: 'Lam', chapters: 5 },
  { name: 'Ezekiel', abbr: 'Eze', chapters: 48 },
  { name: 'Daniel', abbr: 'Dan', chapters: 12 },
  { name: 'Hosea', abbr: 'Hos', chapters: 14 },
  { name: 'Joel', abbr: 'Joe', chapters: 3 },
  { name: 'Amos', abbr: 'Amo', chapters: 9 },
  { name: 'Obadiah', abbr: 'Oba', chapters: 1 },
  { name: 'Jonah', abbr: 'Jon', chapters: 4 },
  { name: 'Micah', abbr: 'Mic', chapters: 7 },
  { name: 'Nahum', abbr: 'Nah', chapters: 3 },
  { name: 'Habakkuk', abbr: 'Hab', chapters: 3 },
  { name: 'Zephaniah', abbr: 'Zep', chapters: 3 },
  { name: 'Haggai', abbr: 'Hag', chapters: 2 },
  { name: 'Zechariah', abbr: 'Zec', chapters: 14 },
  { name: 'Malachi', abbr: 'Mal', chapters: 4 },
  { name: 'Matthew', abbr: 'Mat', chapters: 28 },
  { name: 'Mark', abbr: 'Mar', chapters: 16 },
  { name: 'Luke', abbr: 'Luk', chapters: 24 },
  { name: 'John', abbr: 'Joh', chapters: 21 },
  { name: 'Acts', abbr: 'Act', chapters: 28 },
  { name: 'Romans', abbr: 'Rom', chapters: 16 },
  { name: '1 Corinthians', abbr: '1Co', chapters: 16 },
  { name: '2 Corinthians', abbr: '2Co', chapters: 13 },
  { name: 'Galatians', abbr: 'Gal', chapters: 6 },
  { name: 'Ephesians', abbr: 'Eph', chapters: 6 },
  { name: 'Philippians', abbr: 'Phi', chapters: 4 },
  { name: 'Colossians', abbr: 'Col', chapters: 4 },
  { name: '1 Thessalonians', abbr: '1Th', chapters: 5 },
  { name: '2 Thessalonians', abbr: '2Th', chapters: 3 },
  { name: '1 Timothy', abbr: '1Ti', chapters: 6 },
  { name: '2 Timothy', abbr: '2Ti', chapters: 4 },
  { name: 'Titus', abbr: 'Tit', chapters: 3 },
  { name: 'Philemon', abbr: 'Phm', chapters: 1 },
  { name: 'Hebrews', abbr: 'Heb', chapters: 13 },
  { name: 'James', abbr: 'Jam', chapters: 5 },
  { name: '1 Peter', abbr: '1Pe', chapters: 5 },
  { name: '2 Peter', abbr: '2Pe', chapters: 3 },
  { name: '1 John', abbr: '1Jo', chapters: 5 },
  { name: '2 John', abbr: '2Jo', chapters: 1 },
  { name: '3 John', abbr: '3Jo', chapters: 1 },
  { name: 'Jude', abbr: 'Jud', chapters: 1 },
  { name: 'Revelation', abbr: 'Rev', chapters: 22 }
];

// Book name normalization map
const BOOK_ALIASES = {
  'gen': 'Genesis', 'genesis': 'Genesis',
  'exo': 'Exodus', 'exodus': 'Exodus', 'ex': 'Exodus',
  'lev': 'Leviticus', 'leviticus': 'Leviticus',
  'num': 'Numbers', 'numbers': 'Numbers',
  'deu': 'Deuteronomy', 'deuteronomy': 'Deuteronomy', 'deut': 'Deuteronomy',
  'jos': 'Joshua', 'joshua': 'Joshua', 'josh': 'Joshua',
  'jdg': 'Judges', 'judges': 'Judges', 'judg': 'Judges',
  'rut': 'Ruth', 'ruth': 'Ruth',
  '1sa': '1 Samuel', '1 samuel': '1 Samuel', '1sam': '1 Samuel', '1 sam': '1 Samuel',
  '2sa': '2 Samuel', '2 samuel': '2 Samuel', '2sam': '2 Samuel', '2 sam': '2 Samuel',
  '1ki': '1 Kings', '1 kings': '1 Kings', '1kgs': '1 Kings',
  '2ki': '2 Kings', '2 kings': '2 Kings', '2kgs': '2 Kings',
  '1ch': '1 Chronicles', '1 chronicles': '1 Chronicles', '1chr': '1 Chronicles',
  '2ch': '2 Chronicles', '2 chronicles': '2 Chronicles', '2chr': '2 Chronicles',
  'ezr': 'Ezra', 'ezra': 'Ezra',
  'neh': 'Nehemiah', 'nehemiah': 'Nehemiah',
  'est': 'Esther', 'esther': 'Esther',
  'job': 'Job',
  'psa': 'Psalms', 'psalms': 'Psalms', 'psalm': 'Psalms', 'ps': 'Psalms',
  'pro': 'Proverbs', 'proverbs': 'Proverbs', 'prov': 'Proverbs',
  'ecc': 'Ecclesiastes', 'ecclesiastes': 'Ecclesiastes', 'eccl': 'Ecclesiastes',
  'son': 'Song of Solomon', 'song of solomon': 'Song of Solomon', 'song': 'Song of Solomon', 'sos': 'Song of Solomon', 'songs': 'Song of Solomon',
  'isa': 'Isaiah', 'isaiah': 'Isaiah',
  'jer': 'Jeremiah', 'jeremiah': 'Jeremiah',
  'lam': 'Lamentations', 'lamentations': 'Lamentations',
  'eze': 'Ezekiel', 'ezekiel': 'Ezekiel', 'ezek': 'Ezekiel',
  'dan': 'Daniel', 'daniel': 'Daniel',
  'hos': 'Hosea', 'hosea': 'Hosea',
  'joe': 'Joel', 'joel': 'Joel',
  'amo': 'Amos', 'amos': 'Amos',
  'oba': 'Obadiah', 'obadiah': 'Obadiah', 'obad': 'Obadiah',
  'jon': 'Jonah', 'jonah': 'Jonah',
  'mic': 'Micah', 'micah': 'Micah',
  'nah': 'Nahum', 'nahum': 'Nahum',
  'hab': 'Habakkuk', 'habakkuk': 'Habakkuk',
  'zep': 'Zephaniah', 'zephaniah': 'Zephaniah', 'zeph': 'Zephaniah',
  'hag': 'Haggai', 'haggai': 'Haggai',
  'zec': 'Zechariah', 'zechariah': 'Zechariah', 'zech': 'Zechariah',
  'mal': 'Malachi', 'malachi': 'Malachi',
  'mat': 'Matthew', 'matthew': 'Matthew', 'matt': 'Matthew', 'mt': 'Matthew',
  'mar': 'Mark', 'mark': 'Mark', 'mk': 'Mark',
  'luk': 'Luke', 'luke': 'Luke', 'lk': 'Luke',
  'joh': 'John', 'john': 'John', 'jn': 'John',
  'act': 'Acts', 'acts': 'Acts',
  'rom': 'Romans', 'romans': 'Romans',
  '1co': '1 Corinthians', '1 corinthians': '1 Corinthians', '1cor': '1 Corinthians',
  '2co': '2 Corinthians', '2 corinthians': '2 Corinthians', '2cor': '2 Corinthians',
  'gal': 'Galatians', 'galatians': 'Galatians',
  'eph': 'Ephesians', 'ephesians': 'Ephesians',
  'phi': 'Philippians', 'philippians': 'Philippians', 'phil': 'Philippians',
  'col': 'Colossians', 'colossians': 'Colossians',
  '1th': '1 Thessalonians', '1 thessalonians': '1 Thessalonians', '1thess': '1 Thessalonians',
  '2th': '2 Thessalonians', '2 thessalonians': '2 Thessalonians', '2thess': '2 Thessalonians',
  '1ti': '1 Timothy', '1 timothy': '1 Timothy', '1tim': '1 Timothy',
  '2ti': '2 Timothy', '2 timothy': '2 Timothy', '2tim': '2 Timothy',
  'tit': 'Titus', 'titus': 'Titus',
  'phm': 'Philemon', 'philemon': 'Philemon', 'phlm': 'Philemon',
  'heb': 'Hebrews', 'hebrews': 'Hebrews',
  'jam': 'James', 'james': 'James', 'jas': 'James',
  '1pe': '1 Peter', '1 peter': '1 Peter', '1pet': '1 Peter',
  '2pe': '2 Peter', '2 peter': '2 Peter', '2pet': '2 Peter',
  '1jo': '1 John', '1 john': '1 John', '1jn': '1 John',
  '2jo': '2 John', '2 john': '2 John', '2jn': '2 John',
  '3jo': '3 John', '3 john': '3 John', '3jn': '3 John',
  'jud': 'Jude', 'jude': 'Jude',
  'rev': 'Revelation', 'revelation': 'Revelation'
};

/**
 * Normalize a book name to the standard form
 */
export function normalizeBookName(bookName) {
  const normalized = bookName.toLowerCase().trim();
  return BOOK_ALIASES[normalized] || bookName;
}

/**
 * Parse a Bible reference string (e.g., "John 3:16" or "Romans 8:28-30")
 */
export function parseReference(reference) {
  // Pattern: Book Chapter:Verse(-EndVerse)
  const pattern = /^(\d?\s*[a-zA-Z]+(?:\s+[a-zA-Z]+)*)\s+(\d+):(\d+)(?:-(\d+))?$/;
  const match = reference.trim().match(pattern);

  if (!match) {
    return null;
  }

  const [, bookName, chapter, startVerse, endVerse] = match;
  const normalizedBook = normalizeBookName(bookName);

  return {
    book: normalizedBook,
    chapter: parseInt(chapter, 10),
    startVerse: parseInt(startVerse, 10),
    endVerse: endVerse ? parseInt(endVerse, 10) : parseInt(startVerse, 10)
  };
}

/**
 * Format a reference to standard form
 */
export function formatReference(book, chapter, verse, endVerse = null) {
  if (endVerse && endVerse !== verse) {
    return `${book} ${chapter}:${verse}-${endVerse}`;
  }
  return `${book} ${chapter}:${verse}`;
}

/**
 * Load Bible data from bundled JSON or fetch from CDN
 */
export async function loadBibleData(onProgress) {
  // Check if already loaded
  const loaded = await isBibleLoaded();
  if (loaded) {
    const count = await getVerseCount();
    onProgress?.({ phase: 'complete', progress: 100, message: `Bible loaded (${count.toLocaleString()} verses)` });
    return true;
  }

  try {
    onProgress?.({ phase: 'downloading', progress: 0, message: 'Downloading Bible data...' });

    // Try to load from our bundled data first
    let bibleData;
    try {
      const response = await fetch(new URL('../data/web-bible.json', import.meta.url));
      if (response.ok) {
        bibleData = await response.json();
      }
    } catch (e) {
      // Bundled data not available, will generate minimal dataset
      console.log('Bundled Bible data not found, using embedded data');
    }

    if (!bibleData) {
      // Use embedded essential verses for demo
      bibleData = getEssentialVerses();
    }

    onProgress?.({ phase: 'processing', progress: 50, message: 'Processing Bible data...' });

    // Process and save verses
    const verses = [];
    let processedCount = 0;
    const totalBooks = bibleData.length || Object.keys(bibleData).length;

    if (Array.isArray(bibleData)) {
      // Format: [{ book: 'Genesis', chapters: [{ chapter: 1, verses: [{ verse: 1, text: '...' }] }] }]
      for (const bookData of bibleData) {
        for (const chapterData of bookData.chapters) {
          for (const verseData of chapterData.verses) {
            verses.push({
              id: `${bookData.book}-${chapterData.chapter}-${verseData.verse}`,
              book: bookData.book,
              chapter: chapterData.chapter,
              verse: verseData.verse,
              text: verseData.text,
              reference: `${bookData.book} ${chapterData.chapter}:${verseData.verse}`
            });
          }
        }
        processedCount++;
        const progress = 50 + (processedCount / totalBooks) * 40;
        onProgress?.({ phase: 'processing', progress, message: `Processing ${bookData.book}...` });
      }
    } else {
      // Handle flat object format
      for (const [key, text] of Object.entries(bibleData)) {
        const [book, chapter, verse] = key.split('-');
        verses.push({
          id: key,
          book,
          chapter: parseInt(chapter, 10),
          verse: parseInt(verse, 10),
          text,
          reference: `${book} ${chapter}:${verse}`
        });
      }
    }

    onProgress?.({ phase: 'saving', progress: 90, message: 'Saving to database...' });

    // Save in batches
    const BATCH_SIZE = 500;
    for (let i = 0; i < verses.length; i += BATCH_SIZE) {
      const batch = verses.slice(i, i + BATCH_SIZE);
      await saveVerses(batch);
      const progress = 90 + (i / verses.length) * 10;
      onProgress?.({ phase: 'saving', progress, message: `Saving verses (${Math.min(i + BATCH_SIZE, verses.length)}/${verses.length})...` });
    }

    // Save metadata
    await saveBibleMetadata({
      translation: 'WEB',
      name: 'World English Bible',
      verseCount: verses.length,
      loadedAt: new Date().toISOString()
    });

    onProgress?.({ phase: 'complete', progress: 100, message: `Bible loaded (${verses.length.toLocaleString()} verses)` });

    return true;
  } catch (error) {
    console.error('Failed to load Bible data:', error);
    onProgress?.({ phase: 'error', progress: 0, message: `Failed to load: ${error.message}` });
    throw error;
  }
}

/**
 * Get list of all Bible books
 */
export function getBibleBooks() {
  return BIBLE_BOOKS;
}

/**
 * Get essential/commonly referenced verses for demo purposes
 * This provides a minimal dataset when the full Bible isn't available
 */
function getEssentialVerses() {
  return [
    {
      book: 'Genesis',
      chapters: [
        {
          chapter: 1,
          verses: [
            { verse: 1, text: 'In the beginning, God created the heavens and the earth.' },
            { verse: 2, text: 'The earth was formless and empty. Darkness was on the surface of the deep and God\'s Spirit was hovering over the surface of the waters.' },
            { verse: 3, text: 'God said, "Let there be light," and there was light.' },
            { verse: 26, text: 'God said, "Let\'s make man in our image, after our likeness. Let them have dominion over the fish of the sea, and over the birds of the sky, and over the livestock, and over all the earth, and over every creeping thing that creeps on the earth."' },
            { verse: 27, text: 'God created man in his own image. In God\'s image he created him; male and female he created them.' }
          ]
        }
      ]
    },
    {
      book: 'Psalms',
      chapters: [
        {
          chapter: 23,
          verses: [
            { verse: 1, text: 'Yahweh is my shepherd; I shall lack nothing.' },
            { verse: 2, text: 'He makes me lie down in green pastures. He leads me beside still waters.' },
            { verse: 3, text: 'He restores my soul. He guides me in the paths of righteousness for his name\'s sake.' },
            { verse: 4, text: 'Even though I walk through the valley of the shadow of death, I will fear no evil, for you are with me. Your rod and your staff, they comfort me.' },
            { verse: 5, text: 'You prepare a table before me in the presence of my enemies. You anoint my head with oil. My cup runs over.' },
            { verse: 6, text: 'Surely goodness and loving kindness shall follow me all the days of my life, and I will dwell in Yahweh\'s house forever.' }
          ]
        },
        {
          chapter: 119,
          verses: [
            { verse: 105, text: 'Your word is a lamp to my feet, and a light for my path.' }
          ]
        }
      ]
    },
    {
      book: 'Proverbs',
      chapters: [
        {
          chapter: 3,
          verses: [
            { verse: 5, text: 'Trust in Yahweh with all your heart, and don\'t lean on your own understanding.' },
            { verse: 6, text: 'In all your ways acknowledge him, and he will make your paths straight.' }
          ]
        }
      ]
    },
    {
      book: 'Isaiah',
      chapters: [
        {
          chapter: 40,
          verses: [
            { verse: 31, text: 'But those who wait for Yahweh will renew their strength. They will mount up with wings like eagles. They will run, and not be weary. They will walk, and not faint.' }
          ]
        },
        {
          chapter: 53,
          verses: [
            { verse: 5, text: 'But he was pierced for our transgressions. He was crushed for our iniquities. The punishment that brought our peace was on him; and by his wounds we are healed.' },
            { verse: 6, text: 'All we like sheep have gone astray. Everyone has turned to his own way; and Yahweh has laid on him the iniquity of us all.' }
          ]
        }
      ]
    },
    {
      book: 'Jeremiah',
      chapters: [
        {
          chapter: 29,
          verses: [
            { verse: 11, text: 'For I know the thoughts that I think toward you," says Yahweh, "thoughts of peace, and not of evil, to give you hope and a future.' }
          ]
        }
      ]
    },
    {
      book: 'Matthew',
      chapters: [
        {
          chapter: 5,
          verses: [
            { verse: 3, text: 'Blessed are the poor in spirit, for theirs is the Kingdom of Heaven.' },
            { verse: 4, text: 'Blessed are those who mourn, for they shall be comforted.' },
            { verse: 14, text: 'You are the light of the world. A city located on a hill can\'t be hidden.' },
            { verse: 16, text: 'Even so, let your light shine before men, that they may see your good works and glorify your Father who is in heaven.' }
          ]
        },
        {
          chapter: 6,
          verses: [
            { verse: 33, text: 'But seek first God\'s Kingdom and his righteousness; and all these things will be given to you as well.' }
          ]
        },
        {
          chapter: 11,
          verses: [
            { verse: 28, text: 'Come to me, all you who labor and are heavily burdened, and I will give you rest.' },
            { verse: 29, text: 'Take my yoke upon you and learn from me, for I am gentle and humble in heart; and you will find rest for your souls.' },
            { verse: 30, text: 'For my yoke is easy, and my burden is light.' }
          ]
        },
        {
          chapter: 22,
          verses: [
            { verse: 37, text: 'Jesus said to him, "\'You shall love the Lord your God with all your heart, with all your soul, and with all your mind.\'"' },
            { verse: 38, text: 'This is the first and great commandment.' },
            { verse: 39, text: 'A second likewise is this, \'You shall love your neighbor as yourself.\'' }
          ]
        },
        {
          chapter: 28,
          verses: [
            { verse: 19, text: 'Go and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit,' },
            { verse: 20, text: 'teaching them to observe all things that I commanded you. Behold, I am with you always, even to the end of the age." Amen.' }
          ]
        }
      ]
    },
    {
      book: 'John',
      chapters: [
        {
          chapter: 1,
          verses: [
            { verse: 1, text: 'In the beginning was the Word, and the Word was with God, and the Word was God.' },
            { verse: 14, text: 'The Word became flesh and lived among us. We saw his glory, such glory as of the only born Son of the Father, full of grace and truth.' }
          ]
        },
        {
          chapter: 3,
          verses: [
            { verse: 16, text: 'For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.' },
            { verse: 17, text: 'For God didn\'t send his Son into the world to judge the world, but that the world should be saved through him.' }
          ]
        },
        {
          chapter: 14,
          verses: [
            { verse: 6, text: 'Jesus said to him, "I am the way, the truth, and the life. No one comes to the Father, except through me."' },
            { verse: 27, text: 'Peace I leave with you. My peace I give to you; not as the world gives, I give to you. Don\'t let your heart be troubled, neither let it be fearful.' }
          ]
        },
        {
          chapter: 15,
          verses: [
            { verse: 5, text: 'I am the vine. You are the branches. He who remains in me and I in him bears much fruit, for apart from me you can do nothing.' }
          ]
        }
      ]
    },
    {
      book: 'Acts',
      chapters: [
        {
          chapter: 1,
          verses: [
            { verse: 8, text: 'But you will receive power when the Holy Spirit has come upon you. You will be witnesses to me in Jerusalem, in all Judea and Samaria, and to the uttermost parts of the earth.' }
          ]
        },
        {
          chapter: 2,
          verses: [
            { verse: 38, text: 'Peter said to them, "Repent and be baptized, every one of you, in the name of Jesus Christ for the forgiveness of sins, and you will receive the gift of the Holy Spirit."' }
          ]
        }
      ]
    },
    {
      book: 'Romans',
      chapters: [
        {
          chapter: 3,
          verses: [
            { verse: 23, text: 'for all have sinned, and fall short of the glory of God;' }
          ]
        },
        {
          chapter: 5,
          verses: [
            { verse: 8, text: 'But God commends his own love toward us, in that while we were yet sinners, Christ died for us.' }
          ]
        },
        {
          chapter: 6,
          verses: [
            { verse: 23, text: 'For the wages of sin is death, but the free gift of God is eternal life in Christ Jesus our Lord.' }
          ]
        },
        {
          chapter: 8,
          verses: [
            { verse: 1, text: 'There is therefore now no condemnation to those who are in Christ Jesus, who don\'t walk according to the flesh, but according to the Spirit.' },
            { verse: 28, text: 'We know that all things work together for good for those who love God, for those who are called according to his purpose.' },
            { verse: 38, text: 'For I am persuaded that neither death, nor life, nor angels, nor principalities, nor things present, nor things to come, nor powers,' },
            { verse: 39, text: 'nor height, nor depth, nor any other created thing will be able to separate us from God\'s love which is in Christ Jesus our Lord.' }
          ]
        },
        {
          chapter: 12,
          verses: [
            { verse: 1, text: 'Therefore I urge you, brothers, by the mercies of God, to present your bodies a living sacrifice, holy, acceptable to God, which is your spiritual service.' },
            { verse: 2, text: 'Don\'t be conformed to this world, but be transformed by the renewing of your mind, so that you may prove what is the good, well-pleasing, and perfect will of God.' }
          ]
        }
      ]
    },
    {
      book: '1 Corinthians',
      chapters: [
        {
          chapter: 10,
          verses: [
            { verse: 13, text: 'No temptation has taken you except what is common to man. God is faithful, who will not allow you to be tempted above what you are able, but will with the temptation also make the way of escape, that you may be able to endure it.' }
          ]
        },
        {
          chapter: 13,
          verses: [
            { verse: 4, text: 'Love is patient and is kind. Love doesn\'t envy. Love doesn\'t brag, is not proud,' },
            { verse: 5, text: 'doesn\'t behave itself inappropriately, doesn\'t seek its own way, is not provoked, takes no account of evil;' },
            { verse: 6, text: 'doesn\'t rejoice in unrighteousness, but rejoices with the truth;' },
            { verse: 7, text: 'bears all things, believes all things, hopes all things, and endures all things.' },
            { verse: 13, text: 'But now faith, hope, and love remain—these three. The greatest of these is love.' }
          ]
        }
      ]
    },
    {
      book: '2 Corinthians',
      chapters: [
        {
          chapter: 5,
          verses: [
            { verse: 17, text: 'Therefore if anyone is in Christ, he is a new creation. The old things have passed away. Behold, all things have become new.' }
          ]
        },
        {
          chapter: 12,
          verses: [
            { verse: 9, text: 'He has said to me, "My grace is sufficient for you, for my power is made perfect in weakness." Most gladly therefore I will rather glory in my weaknesses, that the power of Christ may rest on me.' }
          ]
        }
      ]
    },
    {
      book: 'Galatians',
      chapters: [
        {
          chapter: 2,
          verses: [
            { verse: 20, text: 'I have been crucified with Christ, and it is no longer I who live, but Christ lives in me. That life which I now live in the flesh, I live by faith in the Son of God, who loved me and gave himself up for me.' }
          ]
        },
        {
          chapter: 5,
          verses: [
            { verse: 22, text: 'But the fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faith,' },
            { verse: 23, text: 'gentleness, and self-control. Against such things there is no law.' }
          ]
        }
      ]
    },
    {
      book: 'Ephesians',
      chapters: [
        {
          chapter: 2,
          verses: [
            { verse: 8, text: 'for by grace you have been saved through faith, and that not of yourselves; it is the gift of God,' },
            { verse: 9, text: 'not of works, that no one would boast.' },
            { verse: 10, text: 'For we are his workmanship, created in Christ Jesus for good works, which God prepared before that we would walk in them.' }
          ]
        },
        {
          chapter: 6,
          verses: [
            { verse: 10, text: 'Finally, be strong in the Lord and in the strength of his might.' },
            { verse: 11, text: 'Put on the whole armor of God, that you may be able to stand against the wiles of the devil.' }
          ]
        }
      ]
    },
    {
      book: 'Philippians',
      chapters: [
        {
          chapter: 4,
          verses: [
            { verse: 6, text: 'In nothing be anxious, but in everything, by prayer and petition with thanksgiving, let your requests be made known to God.' },
            { verse: 7, text: 'And the peace of God, which surpasses all understanding, will guard your hearts and your thoughts in Christ Jesus.' },
            { verse: 13, text: 'I can do all things through Christ who strengthens me.' }
          ]
        }
      ]
    },
    {
      book: 'Colossians',
      chapters: [
        {
          chapter: 3,
          verses: [
            { verse: 23, text: 'And whatever you do, work heartily, as for the Lord and not for men,' },
            { verse: 24, text: 'knowing that from the Lord you will receive the reward of the inheritance; for you serve the Lord Christ.' }
          ]
        }
      ]
    },
    {
      book: '2 Timothy',
      chapters: [
        {
          chapter: 3,
          verses: [
            { verse: 16, text: 'Every Scripture is God-breathed and profitable for teaching, for reproof, for correction, and for instruction in righteousness,' },
            { verse: 17, text: 'that each person who belongs to God may be complete, thoroughly equipped for every good work.' }
          ]
        }
      ]
    },
    {
      book: 'Hebrews',
      chapters: [
        {
          chapter: 4,
          verses: [
            { verse: 12, text: 'For the word of God is living and active, and sharper than any two-edged sword, piercing even to the dividing of soul and spirit, of both joints and marrow, and is able to discern the thoughts and intentions of the heart.' }
          ]
        },
        {
          chapter: 11,
          verses: [
            { verse: 1, text: 'Now faith is assurance of things hoped for, proof of things not seen.' },
            { verse: 6, text: 'Without faith it is impossible to be well pleasing to him, for he who comes to God must believe that he exists, and that he is a rewarder of those who seek him.' }
          ]
        },
        {
          chapter: 12,
          verses: [
            { verse: 1, text: 'Therefore let\'s also, seeing we are surrounded by so great a cloud of witnesses, lay aside every weight and the sin which so easily entangles us, and let\'s run with perseverance the race that is set before us,' },
            { verse: 2, text: 'looking to Jesus, the author and perfecter of faith, who for the joy that was set before him endured the cross, despising its shame, and has sat down at the right hand of the throne of God.' }
          ]
        }
      ]
    },
    {
      book: 'James',
      chapters: [
        {
          chapter: 1,
          verses: [
            { verse: 2, text: 'Count it all joy, my brothers, when you fall into various temptations,' },
            { verse: 3, text: 'knowing that the testing of your faith produces endurance.' },
            { verse: 5, text: 'But if any of you lacks wisdom, let him ask of God, who gives to all liberally and without reproach, and it will be given to him.' }
          ]
        }
      ]
    },
    {
      book: '1 Peter',
      chapters: [
        {
          chapter: 5,
          verses: [
            { verse: 7, text: 'casting all your worries on him, because he cares for you.' }
          ]
        }
      ]
    },
    {
      book: '1 John',
      chapters: [
        {
          chapter: 1,
          verses: [
            { verse: 9, text: 'If we confess our sins, he is faithful and righteous to forgive us the sins and to cleanse us from all unrighteousness.' }
          ]
        },
        {
          chapter: 4,
          verses: [
            { verse: 8, text: 'He who doesn\'t love doesn\'t know God, for God is love.' },
            { verse: 19, text: 'We love him, because he first loved us.' }
          ]
        }
      ]
    },
    {
      book: 'Revelation',
      chapters: [
        {
          chapter: 21,
          verses: [
            { verse: 4, text: 'He will wipe away every tear from their eyes. Death will be no more; neither will there be mourning, nor crying, nor pain any more. The first things have passed away.' }
          ]
        },
        {
          chapter: 22,
          verses: [
            { verse: 20, text: 'He who testifies these things says, "Yes, I come quickly." Amen! Yes, come, Lord Jesus.' }
          ]
        }
      ]
    }
  ];
}
