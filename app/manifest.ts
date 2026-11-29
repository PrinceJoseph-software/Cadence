import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Cadence: conversation dynamics',
    short_name: 'Cadence',
    description:
      'Read the mood of any chat and know how to reply. Import WhatsApp, Telegram, Discord, Slack and more. Runs privately on your device.',
    start_url: '/workbench?source=pwa',
    scope: '/',
    display: 'standalone',
    display_override: ['window-controls-overlay', 'standalone'],
    orientation: 'any',
    background_color: '#F6F7F9',
    theme_color: '#0F172A',
    categories: ['productivity', 'utilities', 'social'],
    lang: 'en',
    dir: 'auto',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
      { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
    screenshots: [
      { src: '/screenshots/workbench-wide.png', sizes: '1280x800', type: 'image/png', form_factor: 'wide', label: 'Workbench: mood, signals and a suggested reply' },
      { src: '/screenshots/group-wide.png', sizes: '1280x800', type: 'image/png', form_factor: 'wide', label: 'Group view: each person, who mirrors whom, tension over time' },
      { src: '/screenshots/workbench-narrow.png', sizes: '390x844', type: 'image/png', form_factor: 'narrow', label: 'Workbench on a phone' },
    ],
    shortcuts: [
      { name: 'Open the workbench', short_name: 'Workbench', url: '/workbench?source=shortcut', icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }] },
    ],
  };
}
