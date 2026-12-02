// Public links shown after applying. WhatsApp, the Telegram bot and YouTube are for everyone; Instagram only for senior batches (see rules.js).
import { siInstagram, siTelegram, siWhatsapp, siYoutube } from 'simple-icons';
import { showsInstagram } from './rules';

export const LINKS = {
  whatsapp: import.meta.env.VITE_WHATSAPP_CHANNEL_URL || 'https://whatsapp.com/channel/0029VbE61w93AzNW0PCaEe1K',
  telegram: import.meta.env.VITE_TELEGRAM_BOT_URL || 'https://t.me/bioverse_manager_bot',
  youtube: import.meta.env.VITE_YOUTUBE_URL || 'https://youtube.com/@bio-verse.official',
  instagram: 'https://www.instagram.com/bio_verse.official',
  instagramTeacher: 'https://www.instagram.com/mrbio_360',
};

// The buttons for a student in this class, in order. An empty link is skipped.
export function linksFor(cls, links = LINKS) {
  const list = [
    { key: 'whatsapp', label: 'Join our WhatsApp channel', href: links.whatsapp, icon: siWhatsapp.path },
    { key: 'telegram', label: 'Get fee updates on Telegram', href: links.telegram, icon: siTelegram.path },
    { key: 'youtube', label: 'Watch us on YouTube', href: links.youtube, icon: siYoutube.path },
  ];
  if (showsInstagram(cls)) {
    list.push({ key: 'instagram', label: 'Follow Bio-Verse on Instagram', href: links.instagram, icon: siInstagram.path });
    list.push({ key: 'instagramTeacher', label: 'Follow Mr. Bio on Instagram', href: links.instagramTeacher, icon: siInstagram.path });
  }
  return list.filter((l) => l.href);
}
