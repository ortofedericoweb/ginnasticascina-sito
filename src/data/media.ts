// Accesso a poster dei video e foto, ottimizzati da Astro in fase di build
import type { ImageMetadata } from 'astro';
import { getImage } from 'astro:assets';

const posters = import.meta.glob<{ default: ImageMetadata }>('../assets/poster/*.jpg', { eager: true });
const fotos = import.meta.glob<{ default: ImageMetadata }>('../assets/foto/*.{jpg,png}', { eager: true });

export function poster(name: string): ImageMetadata {
  const m = posters[`../assets/poster/${name}.jpg`];
  if (!m) throw new Error(`Poster mancante: ${name}`);
  return m.default;
}

export function foto(name: string): ImageMetadata {
  const key = Object.keys(fotos).find((k) => k.includes(`/foto/${name}.`));
  if (!key) throw new Error(`Foto mancante: ${name}`);
  return fotos[key].default;
}

// URL WebP di un poster, per l'attributo poster dei <video>
export async function posterUrl(name: string, width = 600): Promise<string> {
  const img = await getImage({ src: poster(name), format: 'webp', width, quality: 70 });
  return img.src;
}
