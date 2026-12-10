// Record rights and provenance for every photo or illustration. See IMAGE-INVENTORY.md.
const descriptions = {
  home: 'Three people reviewing a laptop at a long table beside sunlit office windows.',
  about: 'Sunlight crossing a light wood meeting table in an unoccupied conference room.',
  software: 'A person working at a laptop and a larger monitor showing a code editor.',
  security: 'A bright aisle between rows of dark server cabinets.',
  lab: 'Two people reviewing printed material beside a monitor at a research workbench.',
  insights: 'An open notebook, pen and the corner of a laptop on a sunlit desk.',
  contact: 'A daylit office corridor lined with glass and warm wood partitions.'
};

export const photoManifest = Object.fromEntries(Object.entries(descriptions).map(([slot, alt]) => {
  const sizes = slot === 'home' ? [[600, 400], [1200, 800]] : [[376, 164], [752, 328]];
  return [slot, {
    alt,
    kind: 'illustration',
    credit: 'OpenAI image generation',
    license: 'Original image generation for this project. No external stock image.',
    variants: ['webp', 'jpg'].flatMap(format => sizes.map(([width, height]) => ({
      file: slot + '-' + width + '.' + format, width, height
    })))
  }];
}));

const slots = new Set(['home', 'about', 'software', 'security', 'lab', 'workspace', 'insights', 'contact']);
const formats = { webp: 'image/webp', avif: 'image/avif', jpg: 'image/jpeg', png: 'image/png' };

export async function preparePhotos(manifest, emit) {
  const photos = {};
  for (const [slot, photo] of Object.entries(manifest)) {
    if (!slots.has(slot) || !photo.alt?.trim() || !photo.credit?.trim() || !photo.license?.trim()) {
      throw new Error('Photo slot needs valid placement, alt text, credit and licence: ' + slot);
    }
    if (!['stock', 'approved', 'illustration', 'product'].includes(photo.kind) || (slot === 'workspace') !== (photo.kind === 'product')) {
      throw new Error('Photo has an invalid provenance for slot ' + slot);
    }
    const groups = {};
    for (const variant of photo.variants ?? []) {
      const extension = variant.file?.split('.').at(-1);
      if (!/^[a-z0-9-]+\.(webp|avif|jpg|png)$/.test(variant.file ?? '') ||
          !Number.isSafeInteger(variant.width) || variant.width < 1 ||
          !Number.isSafeInteger(variant.height) || variant.height < 1) {
        throw new Error('Invalid local photo variant for slot ' + slot);
      }
      const group = groups[extension] ??= [];
      if (group.some(item => item.width === variant.width)) throw new Error('Duplicate photo width in ' + slot);
      try {
        group.push({ ...variant, file: await emit(variant.file) });
      } catch (error) {
        throw new Error('Cannot prepare photo ' + slot + ': ' + variant.file, { cause: error });
      }
    }
    const fallback = groups.jpg ?? groups.png;
    if (!fallback?.length) throw new Error('JPEG or PNG fallback required for photo ' + slot);
    for (const group of Object.values(groups)) group.sort((left, right) => left.width - right.width);
    photos[slot] = {
      alt: photo.alt, credit: photo.credit, kind: photo.kind, fallback,
      sources: Object.entries(formats).flatMap(([extension, type]) =>
        groups[extension] && groups[extension] !== fallback ? [{ type, variants: groups[extension] }] : [])
    };
  }
  return photos;
}
