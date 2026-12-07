export const CURATED_LOCATION_IMAGES: Record<string, string> = {
  gate: '/v7/adventure/photo-1509198397868-475647b2a1e5.webp',
  logic: '/v7/adventure/photo-1518770660439-4636190af475.webp',
  cpu: '/v7/adventure/photo-1518770660439-4636190af475.webp',
  circuit: '/v7/adventure/photo-1550751827-4bd374c3f58b.webp',
  silicon: '/v7/adventure/photo-1518770660439-4636190af475.webp',
  hardware: '/v7/adventure/photo-1581091226825-a6a2a5aee158.webp',
  packet: '/v7/adventure/photo-1544197150-b99a580bb7a8.webp',
  network: '/v7/adventure/photo-1544197150-b99a580bb7a8.webp',
  router: '/v7/adventure/photo-1558494949-ef010cbdcc31.webp',
  subnet: '/v7/adventure/photo-1509198397868-475647b2a1e5.webp',
  highway: '/v7/adventure/photo-1508739773434-c26b3d09e071.webp',
  bridge: '/v7/adventure/photo-1508739773434-c26b3d09e071.webp',
  memory: '/v7/adventure/photo-1526374965328-7f61d4dc18c5.webp',
  heap: '/v7/adventure/photo-1526374965328-7f61d4dc18c5.webp',
  stack: '/v7/adventure/photo-1526374965328-7f61d4dc18c5.webp',
  tree: '/v7/adventure/photo-1513836279014-a89f7a76ae86.webp',
  labyrinth: '/v7/adventure/photo-1519501025264-65ba15a82390.webp',
  vault: '/v7/adventure/photo-1526374965328-7f61d4dc18c5.webp',
  core: '/v7/adventure/photo-1618005182384-a83a8bd57fbe.webp',
  ai: '/v7/adventure/photo-1618005182384-a83a8bd57fbe.webp',
  sanctum: '/v7/adventure/photo-1618005182384-a83a8bd57fbe.webp',
  quantum: '/v7/adventure/photo-1635070041078-e363dbe005cb.webp',
  mainframe: '/v7/adventure/photo-1558494949-ef010cbdcc31.webp',
  server: '/v7/adventure/photo-1558494949-ef010cbdcc31.webp',
  cyberpunk: '/v7/adventure/photo-1519501025264-65ba15a82390.webp',
  city: '/v7/adventure/photo-1519501025264-65ba15a82390.webp',
  space: '/v7/adventure/photo-1451187580459-43490279c0fa.webp',
  galaxy: '/v7/adventure/photo-1451187580459-43490279c0fa.webp',
  stars: '/v7/adventure/photo-1506703719100-a0f3a48c0f86.webp',
  fantasy: '/v7/adventure/photo-1518709268805-4e9042af9f23.webp',
  castle: '/v7/adventure/photo-1518709268805-4e9042af9f23.webp',
  forest: '/v7/adventure/photo-1448375240586-882707db888b.webp',
  dungeon: '/v7/adventure/photo-1509198397868-475647b2a1e5.webp',
  library: '/v7/adventure/photo-1521587760476-6c12a4b040da.webp',
  terminal: '/v7/adventure/photo-1629654297299-c8506221ca97.webp',
  code: '/v7/adventure/photo-1526374965328-7f61d4dc18c5.webp'
};

export const DEFAULT_FALLBACK_IMAGE = '/v7/adventure/photo-1558494949-ef010cbdcc31.webp';

export function resolveLocationImageUrl(locationName = '', theme = 'cyberpunk', explicitUrl?: string): string {
  if (explicitUrl && explicitUrl.startsWith('http')) return explicitUrl;
  const query = (locationName + ' ' + theme).toLowerCase();
  for (const [k, url] of Object.entries(CURATED_LOCATION_IMAGES)) {
    if (query.includes(k)) return url;
  }
  if (theme === 'scifi' || theme === 'space') return CURATED_LOCATION_IMAGES['space'];
  if (theme === 'fantasy') return CURATED_LOCATION_IMAGES['fantasy'];
  if (theme === 'retro_terminal') return CURATED_LOCATION_IMAGES['terminal'];
  return DEFAULT_FALLBACK_IMAGE;
}
