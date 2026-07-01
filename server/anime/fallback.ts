import type { AniMedia } from './types'

// Used only when AniList is unreachable. Real AniList ids so links still resolve.
export const FALLBACK_MEDIA: AniMedia[] = [
  {
    id: 5114, title: { english: 'Fullmetal Alchemist: Brotherhood', romaji: 'Hagane no Renkinjutsushi', native: '鋼の錬金術師 FULLMETAL ALCHEMIST' },
    averageScore: 90, meanScore: 90, favourites: 69428, episodes: 64, seasonYear: 2009, format: 'TV', status: 'FINISHED',
    genres: ['Action', 'Adventure', 'Drama', 'Fantasy'], studios: { nodes: [{ name: 'Bones' }] },
    coverImage: { large: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx5114-nSWCgQlmOMtj.jpg', color: '#e4c993' },
    description: 'Two brothers break the laws of alchemy and chase a way to undo what it cost them.',
    externalLinks: [{ site: 'Crunchyroll', url: '', type: 'STREAMING' }, { site: 'Netflix', url: '', type: 'STREAMING' }, { site: 'Hulu', url: '', type: 'STREAMING' }],
    tags: [{ name: 'Alchemy', rank: 90 }, { name: 'Military', rank: 80 }, { name: 'Tragedy', rank: 75 }]
  },
  {
    id: 9253, title: { english: 'Steins;Gate', romaji: 'Steins;Gate', native: 'シュタインズ・ゲート' },
    averageScore: 91, meanScore: 90, favourites: 58000, episodes: 24, seasonYear: 2011, format: 'TV', status: 'FINISHED',
    genres: ['Sci-Fi', 'Thriller', 'Drama'], studios: { nodes: [{ name: 'White Fox' }] },
    coverImage: { large: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx9253-K8s7z6dFvqYy.jpg', color: '#2e6fd6' },
    description: 'A self-styled mad scientist finds his microwave can text the past — then pays for it.',
    externalLinks: [{ site: 'Crunchyroll', url: '', type: 'STREAMING' }, { site: 'HIDIVE', url: '', type: 'STREAMING' }],
    tags: [{ name: 'Time Travel', rank: 92 }, { name: 'Conspiracy', rank: 78 }]
  },
  {
    id: 20665, title: { english: 'Your Lie in April', romaji: 'Shigatsu wa Kimi no Uso', native: '四月は君の嘘' },
    averageScore: 84, meanScore: 85, favourites: 40000, episodes: 22, seasonYear: 2014, format: 'TV', status: 'FINISHED',
    genres: ['Romance', 'Drama', 'Music'], studios: { nodes: [{ name: 'A-1 Pictures' }] },
    coverImage: { large: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx20665-Cf2nFOIcsBkN.png', color: '#86c9e4' },
    description: 'A piano prodigy frozen by grief is pulled back to music by a fearless violinist.',
    externalLinks: [{ site: 'Crunchyroll', url: '', type: 'STREAMING' }, { site: 'Netflix', url: '', type: 'STREAMING' }],
    tags: [{ name: 'Music', rank: 95 }, { name: 'Tragedy', rank: 80 }]
  },
  {
    id: 140960, title: { english: 'Spy x Family', romaji: 'Spy x Family', native: 'スパイファミリー' },
    averageScore: 85, meanScore: 86, favourites: 38000, episodes: 25, seasonYear: 2022, format: 'TV', status: 'FINISHED',
    genres: ['Comedy', 'Action', 'Slice of Life'], studios: { nodes: [{ name: 'Wit Studio' }] },
    coverImage: { large: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx140960-Y1fbgyeFA22v.png', color: '#e49335' },
    description: 'A spy, an assassin and a telepath fake a family — and slowly become a real one.',
    externalLinks: [{ site: 'Crunchyroll', url: '', type: 'STREAMING' }, { site: 'Hulu', url: '', type: 'STREAMING' }],
    tags: [{ name: 'Espionage', rank: 88 }, { name: 'Family', rank: 82 }]
  },
  {
    id: 97986, title: { english: 'Made in Abyss', romaji: 'Made in Abyss', native: 'メイドインアビス' },
    averageScore: 86, meanScore: 86, favourites: 33000, episodes: 13, seasonYear: 2017, format: 'TV', status: 'FINISHED',
    genres: ['Fantasy', 'Adventure', 'Sci-Fi'], studios: { nodes: [{ name: 'Kinema Citrus' }] },
    coverImage: { large: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx97986-tRKjFA4nfqOq.png', color: '#43c950' },
    description: 'A girl and her robot companion descend a vast, beautiful and merciless chasm.',
    externalLinks: [{ site: 'HIDIVE', url: '', type: 'STREAMING' }, { site: 'Amazon Prime Video', url: '', type: 'STREAMING' }],
    tags: [{ name: 'Dark Fantasy', rank: 87 }, { name: 'Survival', rank: 80 }]
  },
  {
    id: 101922, title: { english: 'Demon Slayer', romaji: 'Kimetsu no Yaiba', native: '鬼滅の刃' },
    averageScore: 83, meanScore: 84, favourites: 52000, episodes: 26, seasonYear: 2019, format: 'TV', status: 'FINISHED',
    genres: ['Action', 'Adventure', 'Fantasy'], studios: { nodes: [{ name: 'ufotable' }] },
    coverImage: { large: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx101922-PEn1CTc93blC.jpg', color: '#3590e4' },
    description: 'A kind boy takes up the blade to cure his sister and avenge his slain family.',
    externalLinks: [{ site: 'Crunchyroll', url: '', type: 'STREAMING' }, { site: 'Netflix', url: '', type: 'STREAMING' }, { site: 'Hulu', url: '', type: 'STREAMING' }],
    tags: [{ name: 'Swordplay', rank: 86 }, { name: 'Demons', rank: 84 }]
  },
  {
    id: 16498, title: { english: 'Attack on Titan', romaji: 'Shingeki no Kyojin', native: '進撃の巨人' },
    averageScore: 84, meanScore: 85, favourites: 95000, episodes: 25, seasonYear: 2013, format: 'TV', status: 'FINISHED',
    genres: ['Action', 'Drama', 'Fantasy'], studios: { nodes: [{ name: 'Wit Studio' }] },
    coverImage: { large: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx16498-C6FPmWm59CyP.jpg', color: '#43505a' },
    description: 'Humanity fights for survival behind giant walls against man-eating titans.',
    externalLinks: [{ site: 'Crunchyroll', url: '', type: 'STREAMING' }, { site: 'Hulu', url: '', type: 'STREAMING' }],
    tags: [{ name: 'Survival', rank: 90 }, { name: 'Tragedy', rank: 85 }]
  },
  {
    id: 127230, title: { english: 'Chainsaw Man', romaji: 'Chainsaw Man', native: 'チェンソーマン' },
    averageScore: 81, meanScore: 82, favourites: 47000, episodes: 12, seasonYear: 2022, format: 'TV', status: 'FINISHED',
    genres: ['Action', 'Horror', 'Supernatural'], studios: { nodes: [{ name: 'MAPPA' }] },
    coverImage: { large: 'https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx127230-FlochcFsyoF4.png', color: '#e45d50' },
    description: 'A young devil hunter merges with his chainsaw dog and joins a government squad.',
    externalLinks: [{ site: 'Crunchyroll', url: '', type: 'STREAMING' }, { site: 'Hulu', url: '', type: 'STREAMING' }],
    tags: [{ name: 'Devils', rank: 88 }, { name: 'Gore', rank: 80 }]
  }
]
