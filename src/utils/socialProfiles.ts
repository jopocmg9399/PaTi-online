import { SocialNetworkId, SocialProfileEntry } from '../types';

export interface SocialNetworkOption {
  id: SocialNetworkId;
  label: string;
  placeholder: string;
  shortTag: string;
}

export const SOCIAL_NETWORK_OPTIONS: SocialNetworkOption[] = [
  { id: 'facebook', label: 'Facebook (Página / Grupo)', placeholder: 'https://facebook.com/tu-pagina o @tu-pagina', shortTag: 'Facebook' },
  { id: 'instagram', label: 'Instagram', placeholder: '@tu_usuario o https://instagram.com/...', shortTag: 'Instagram' },
  { id: 'tiktok', label: 'TikTok', placeholder: '@tu_usuario o https://tiktok.com/@...', shortTag: 'TikTok' },
  { id: 'whatsapp_channel', label: 'WhatsApp (Canal / Grupo / Número)', placeholder: 'https://whatsapp.com/channel/... o +número', shortTag: 'WhatsApp' },
  { id: 'telegram', label: 'Telegram (Canal / Grupo)', placeholder: 'https://t.me/tu_canal o @tu_canal', shortTag: 'Telegram' },
  { id: 'youtube', label: 'YouTube', placeholder: 'https://youtube.com/@tu_canal', shortTag: 'YouTube' },
  { id: 'podcast', label: 'Podcast / Feed RSS', placeholder: 'https://muse.ai/podcasts/feed/...', shortTag: 'Podcast' },
  { id: 'x', label: 'X (Twitter)', placeholder: '@tu_usuario o https://x.com/...', shortTag: 'X' },
  { id: 'linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/in/...', shortTag: 'LinkedIn' },
  { id: 'threads', label: 'Threads', placeholder: '@tu_usuario o https://threads.net/@...', shortTag: 'Threads' },
  { id: 'website', label: 'Sitio Web / Enlace', placeholder: 'https://tu-sitio.com', shortTag: 'Web' },
  { id: 'other', label: 'Otra red social', placeholder: '@usuario o enlace completo', shortTag: 'Otra' },
];

export const SOCIAL_NETWORK_IDS = new Set<string>(SOCIAL_NETWORK_OPTIONS.map((o) => o.id));

export const DEFAULT_CUBA_ADMIN_SOCIAL_SUGGESTIONS: SocialProfileEntry[] = [
  {
    id: 'cuba-fb-default',
    network: 'facebook',
    label: 'Página oficial PaTí',
    handleOrUrl: 'https://www.facebook.com/VentasyMercadeo.PaTi?mibextid=ZbWKwL',
  },
  {
    id: 'cuba-wa-default',
    network: 'whatsapp_channel',
    label: 'WhatsApp Comercial',
    handleOrUrl: '+53 5466 1605',
  },
  {
    id: 'cuba-podcast-default',
    network: 'podcast',
    label: 'Podcast Tiendas del Futuro (RSS)',
    handleOrUrl: 'https://muse.ai/podcasts/feed/915348018339637/6995e2ac-716a-4e7d-939c-4fb37761ee04',
  },
];

export function getSocialNetworkOption(id: SocialNetworkId): SocialNetworkOption {
  return SOCIAL_NETWORK_OPTIONS.find((o) => o.id === id) || SOCIAL_NETWORK_OPTIONS[SOCIAL_NETWORK_OPTIONS.length - 1];
}

export function makeSocialProfileId(prefix = 'soc'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function normalizeSocialProfiles(raw: unknown): SocialProfileEntry[] {
  if (!Array.isArray(raw)) return [];
  const result: SocialProfileEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const entry = item as Record<string, unknown>;
    const handleOrUrl = typeof entry.handleOrUrl === 'string' ? entry.handleOrUrl.trim().slice(0, 320) : '';
    if (!handleOrUrl) continue;
    const rawNetwork = typeof entry.network === 'string' ? entry.network.trim() : 'other';
    const network: SocialNetworkId = SOCIAL_NETWORK_IDS.has(rawNetwork)
      ? (rawNetwork as SocialNetworkId)
      : 'other';
    const idRaw = typeof entry.id === 'string' && /^[a-zA-Z0-9_-]{1,64}$/.test(entry.id)
      ? entry.id
      : makeSocialProfileId('soc');
    const clean: SocialProfileEntry = {
      id: idRaw,
      network,
      handleOrUrl,
    };
    if (typeof entry.label === 'string' && entry.label.trim()) {
      clean.label = entry.label.trim().slice(0, 80);
    }
    if (typeof entry.notes === 'string' && entry.notes.trim()) {
      clean.notes = entry.notes.trim().slice(0, 240);
    }
    result.push(clean);
    if (result.length >= 15) break;
  }
  return result;
}

export function resolveSocialProfileHref(entry: SocialProfileEntry): string | null {
  const val = (entry.handleOrUrl || '').trim();
  if (!val) return null;
  if (/^https?:\/\//i.test(val)) return val;
  if (entry.network === 'whatsapp_channel') {
    const digits = val.replace(/\D/g, '');
    return digits.length >= 7 ? `https://wa.me/${digits}` : null;
  }
  const cleanHandle = val.replace(/^@/, '');
  if (!cleanHandle || /\s/.test(cleanHandle)) return null;
  switch (entry.network) {
    case 'facebook':
      return `https://facebook.com/${cleanHandle}`;
    case 'instagram':
      return `https://instagram.com/${cleanHandle}`;
    case 'tiktok':
      return `https://tiktok.com/@${cleanHandle}`;
    case 'telegram':
      return `https://t.me/${cleanHandle}`;
    case 'youtube':
      return `https://youtube.com/@${cleanHandle}`;
    case 'x':
      return `https://x.com/${cleanHandle}`;
    case 'threads':
      return `https://threads.net/@${cleanHandle}`;
    case 'linkedin':
      return `https://linkedin.com/in/${cleanHandle}`;
    default:
      return null;
  }
}

export function formatSocialProfilesBlock(profiles: SocialProfileEntry[] | undefined): string {
  const valid = normalizeSocialProfiles(profiles);
  if (valid.length === 0) return '';
  return valid
    .map((p) => {
      const opt = getSocialNetworkOption(p.network);
      const title = p.label ? `${opt.shortTag} (${p.label})` : opt.shortTag;
      return `• ${title}: ${p.handleOrUrl}`;
    })
    .join('\n');
}
