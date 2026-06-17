export const AVATAR_PRESETS = [
  { id: 'avatar-1', src: '/hentaiimages/1.webp', label: 'Jujutsu' },
  { id: 'avatar-2', src: '/hentaiimages/2.webp', label: 'Avcı' },
  { id: 'avatar-3', src: '/hentaiimages/3.webp', label: 'İblis' },
  { id: 'avatar-4', src: '/hentaiimages/4.webp', label: 'Zincir' },
  { id: 'avatar-5', src: '/hentaiimages/5.webp', label: 'Futbol' },
  { id: 'avatar-6', src: '/hentaiimages/6.webp', label: 'Kaiju' },
  { id: 'avatar-7', src: '/hentaiimages/7.webp', label: 'Elf' },
  { id: 'avatar-8', src: '/hentaiimages/8.webp', label: 'Korsan' },
];

export const BANNER_PRESETS = [
  {
    id: 'banner-1',
    src: 'https://image.tmdb.org/t/p/original/gmECX1DvFgdUPjtio2zaL8BPYPu.jpg',
    label: 'Lanet Gece',
  },
  {
    id: 'banner-2',
    src: 'https://image.tmdb.org/t/p/original/A6tMQAo6t6eRFCPhsrShmxZLqFB.jpg',
    label: 'Gölge Avcısı',
  },
  {
    id: 'banner-3',
    src: 'https://image.tmdb.org/t/p/original/qFnIn5GkMrFGMSMFBpDGMlqMnFI.jpg',
    label: 'Duvarlar',
  },
  { id: 'banner-4', gradient: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)', label: 'Kozmos' },
  { id: 'banner-5', gradient: 'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)', label: 'Okyanus' },
  { id: 'banner-6', gradient: 'linear-gradient(135deg, #200122, #6f0000)', label: 'Ateş' },
  { id: 'banner-7', gradient: 'linear-gradient(135deg, #0b486b, #f56217)', label: 'Gün Batımı' },
  { id: 'banner-8', gradient: 'linear-gradient(135deg, #134e5e, #71b280)', label: 'Orman' },
];

const DEFAULT_AVATAR = 'avatar-1';
const DEFAULT_BANNER = 'banner-1';

export function getAvatarPreset(id) {
  return AVATAR_PRESETS.find((p) => p.id === id) ?? AVATAR_PRESETS[0];
}

export function getBannerPreset(id) {
  return BANNER_PRESETS.find((p) => p.id === id) ?? BANNER_PRESETS[0];
}

export function getAvatarUrl(id) {
  if (id && (id.startsWith('/') || id.startsWith('http') || id.startsWith('data:'))) {
    return id;
  }
  return getAvatarPreset(id).src;
}

export function getBannerBackground(id) {
  if (id && (id.startsWith('/') || id.startsWith('http') || id.startsWith('data:') || id.includes('linear-gradient'))) {
    const isGradient = id.includes('linear-gradient') || id.includes('gradient');
    return {
      image: isGradient ? null : (id.startsWith('url(') ? id : `url(${id})`),
      gradient: isGradient ? id : null
    };
  }
  const preset = getBannerPreset(id);
  if (preset.src) return { image: `url(${preset.src})`, gradient: null };
  return { image: null, gradient: preset.gradient };
}

export function isValidAvatarId(id) {
  if (id && (id.startsWith('/') || id.startsWith('http') || id.startsWith('data:'))) return true;
  return AVATAR_PRESETS.some((p) => p.id === id);
}

export function isValidBannerId(id) {
  if (id && (id.startsWith('/') || id.startsWith('http') || id.startsWith('data:') || id.includes('linear-gradient'))) return true;
  return BANNER_PRESETS.some((p) => p.id === id);
}

export function getDefaultAvatarId() {
  return DEFAULT_AVATAR;
}

export function getDefaultBannerId() {
  return DEFAULT_BANNER;
}
