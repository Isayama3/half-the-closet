import { CATEGORIES, LOOKBOOK_OUTFITS } from '../data/wardrobeData';

export const COLOR_OPTIONS = [
  'White',
  'Cream',
  'Black',
  'Grey',
  'Brown',
  'Beige',
  'Blue',
  'Red',
  'Green',
  'Pink',
  'Yellow',
  'Purple',
];

export const COLOR_META = {
  White: { tone: 'neutral', isNeutral: true, hex: '#FFFFFF' },
  Cream: { tone: 'warm', isNeutral: true, hex: '#F3EDE0' },
  Black: { tone: 'neutral', isNeutral: true, hex: '#18181B' },
  Grey: { tone: 'neutral', isNeutral: true, hex: '#9CA3AF' },
  Brown: { tone: 'warm', isNeutral: true, hex: '#6B4C3B' },
  Beige: { tone: 'warm', isNeutral: true, hex: '#D6C7B2' },
  Blue: { tone: 'cool', isNeutral: false, hex: '#4B6B94' },
  'Blue Denim': { tone: 'cool', isNeutral: true, hex: '#506F96' },
  Red: { tone: 'accent', isNeutral: false, hex: '#B91C1C' },
  Green: { tone: 'cool', isNeutral: false, hex: '#4D7C5A' },
  Pink: { tone: 'accent', isNeutral: false, hex: '#DB8A9E' },
  Yellow: { tone: 'warm', isNeutral: false, hex: '#D9A73E' },
  Purple: { tone: 'accent', isNeutral: false, hex: '#7E5A9B' },
};

const PIECE_STYLE_PROFILES = {
  // Tops
  'white-scoop-tank': {
    color: 'White',
    tone: 'neutral',
    silhouette: 'fitted',
    texture: 'cotton',
    formality: 1.5,
  },
  'black-square-longsleeve': {
    color: 'Black',
    tone: 'neutral',
    silhouette: 'fitted',
    texture: 'cotton',
    formality: 2.2,
  },
  'blue-pinstripe-cami': {
    color: 'Blue',
    tone: 'cool',
    silhouette: 'fitted',
    texture: 'lace',
    formality: 2.0,
  },
  'white-balloon-shirt': {
    color: 'White',
    tone: 'neutral',
    silhouette: 'voluminous',
    texture: 'cotton',
    formality: 2.5,
  },

  // Outerwear
  'black-leather-jacket': {
    color: 'Black',
    tone: 'neutral',
    silhouette: 'cropped',
    texture: 'leather',
    formality: 2.0,
  },
  'brown-leather-jacket': {
    color: 'Brown',
    tone: 'warm',
    silhouette: 'cropped',
    texture: 'leather',
    formality: 2.0,
  },
  'cream-ruffled-cardigan': {
    color: 'Cream',
    tone: 'warm',
    silhouette: 'fitted',
    texture: 'knit',
    formality: 2.2,
  },

  // Bottoms
  'blue-wide-jeans': {
    color: 'Blue Denim',
    tone: 'cool',
    silhouette: 'wide',
    texture: 'denim',
    formality: 1.4,
  },
  'black-wide-jeans': {
    color: 'Black',
    tone: 'neutral',
    silhouette: 'wide',
    texture: 'denim',
    formality: 2.0,
  },
  'cream-lace-pants': {
    color: 'Cream',
    tone: 'warm',
    silhouette: 'wide',
    texture: 'lace',
    formality: 3.0,
  },
  'brown-speckled-skirt': {
    color: 'Brown',
    tone: 'warm',
    silhouette: 'midi',
    texture: 'speckled',
    formality: 2.7,
  },

  // Shoes
  'cream-chunky-sneakers': {
    color: 'Cream',
    tone: 'warm',
    silhouette: 'chunky',
    texture: 'suede',
    formality: 1.0,
  },
  'black-bow-flats': {
    color: 'Black',
    tone: 'neutral',
    silhouette: 'sleek',
    texture: 'leather',
    formality: 2.6,
  },

  // Accessories
  'black-retro-sunglasses': {
    color: 'Black',
    tone: 'neutral',
    silhouette: 'sleek',
    texture: 'acetate',
    formality: 1.8,
  },
  'red-floral-earrings': {
    color: 'Red',
    tone: 'accent',
    silhouette: 'statement',
    texture: 'enamel',
    formality: 2.8,
  },
};

function normalizeColorName(rawColor) {
  if (!rawColor || rawColor === 'Custom') return 'Neutral';
  if (COLOR_META[rawColor]) return rawColor;
  const lower = String(rawColor).toLowerCase();
  if (lower.includes('denim')) return 'Blue Denim';
  for (const c of COLOR_OPTIONS) {
    if (lower.includes(c.toLowerCase())) return c;
  }
  return 'Cream';
}

export function getPieceProfile(item) {
  if (!item) return null;
  if (PIECE_STYLE_PROFILES[item.id]) {
    return PIECE_STYLE_PROFILES[item.id];
  }

  const name = (item.name || '').toLowerCase();
  const color = normalizeColorName(item.color);
  const meta = COLOR_META[color] || { tone: 'neutral', isNeutral: true };

  let silhouette = 'relaxed';
  if (item.category === 'top') {
    if (name.includes('tank') || name.includes('cami') || name.includes('fitted') || name.includes('body')) {
      silhouette = 'fitted';
    } else if (name.includes('oversized') || name.includes('balloon') || name.includes('puff')) {
      silhouette = 'voluminous';
    }
  } else if (item.category === 'outerwear') {
    silhouette = name.includes('crop') ? 'cropped' : name.includes('oversized') ? 'voluminous' : 'relaxed';
  } else if (item.category === 'bottom') {
    if (name.includes('skirt') || name.includes('midi')) silhouette = 'midi';
    else if (name.includes('wide') || name.includes('baggy') || name.includes('flare')) silhouette = 'wide';
    else if (name.includes('slim') || name.includes('skinny')) silhouette = 'fitted';
  } else if (item.category === 'shoes') {
    silhouette = name.includes('sneaker') || name.includes('boot') || name.includes('chunky') ? 'chunky' : 'sleek';
  } else if (item.category === 'accessory') {
    silhouette = name.includes('statement') || name.includes('earring') ? 'statement' : 'sleek';
  }

  let texture = 'cotton';
  if (name.includes('leather')) texture = 'leather';
  else if (name.includes('denim') || name.includes('jean')) texture = 'denim';
  else if (name.includes('knit') || name.includes('sweater') || name.includes('cardigan')) texture = 'knit';
  else if (name.includes('lace') || name.includes('silk') || name.includes('satin')) texture = 'lace';

  const styles = item.styles || [];
  let formality = 1.8;
  if (styles.includes('Evening') && !styles.includes('Casual')) formality = 2.8;
  else if (styles.includes('Evening')) formality = 2.2;
  else if (styles.includes('Streetwear') && !styles.includes('Evening')) formality = 1.5;

  return {
    color,
    tone: meta.tone,
    silhouette,
    texture,
    formality,
  };
}

function rgbToHsl(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h *= 60;
  }

  return { h, s, l };
}

function classifyPixelColor(r, g, b) {
  const { h, s, l } = rgbToHsl(r, g, b);

  if (l < 0.16) return 'Black';
  if (l > 0.89 && s < 0.18) return 'White';
  if (l > 0.78 && s < 0.35 && h >= 22 && h <= 65) return 'Cream';
  if (s < 0.12) {
    if (l > 0.82) return 'White';
    if (l < 0.25) return 'Black';
    return 'Grey';
  }

  // Warm earth tones (Brown / Beige)
  if (h >= 12 && h <= 46) {
    if (l < 0.44) return 'Brown';
    if (l >= 0.44 && l < 0.78 && s < 0.5) return 'Beige';
    if (l >= 0.78) return 'Cream';
  }

  // Chromatic hues
  if (h < 14 || h >= 342) {
    return l > 0.65 ? 'Pink' : 'Red';
  }
  if (h >= 14 && h < 45) {
    return l < 0.46 ? 'Brown' : 'Yellow';
  }
  if (h >= 45 && h < 72) {
    return s < 0.32 && l > 0.65 ? 'Cream' : 'Yellow';
  }
  if (h >= 72 && h < 168) {
    return 'Green';
  }
  if (h >= 168 && h < 258) {
    return 'Blue';
  }
  if (h >= 258 && h < 312) {
    return 'Purple';
  }
  return 'Pink';
}

/**
 * Fast canvas sampler that ignores transparent pixels and classifies
 * an uploaded garment's dominant color and tone.
 */
export function detectDominantColorFromDataUrl(dataUrl) {
  return new Promise((resolve) => {
    if (!dataUrl || typeof document === 'undefined') {
      resolve({ color: 'Cream', tone: 'neutral' });
      return;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onerror = () => resolve({ color: 'Cream', tone: 'neutral' });
    img.onload = () => {
      try {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);

        const counts = {};
        for (let i = 0; i < data.length; i += 4) {
          const a = data[i + 3];
          if (a < 140) continue;
          const bucket = classifyPixelColor(data[i], data[i + 1], data[i + 2]);
          counts[bucket] = (counts[bucket] || 0) + 1;
        }

        let bestColor = 'Cream';
        let bestCount = -1;
        for (const [color, count] of Object.entries(counts)) {
          if (count > bestCount) {
            bestCount = count;
            bestColor = color;
          }
        }

        const tone = COLOR_META[bestColor]?.tone || 'neutral';
        resolve({ color: bestColor, tone });
      } catch {
        resolve({ color: 'Cream', tone: 'neutral' });
      }
    };
    img.src = dataUrl;
  });
}

export function getOutfitSignature(pieces) {
  return CATEGORIES.map((c) => pieces[c.id] || 'none').join('|');
}

const LOOKBOOK_SIGNATURES = new Set(
  LOOKBOOK_OUTFITS.map((o) => getOutfitSignature(o.pieces))
);

/**
 * Evaluates an assembled outfit (object of item objects keyed by category)
 * and returns a score (0-100), label, and 2-3 concise fashion reasons.
 */
export function evaluateOutfitMatch(outfitItems) {
  const active = CATEGORIES.map((c) => outfitItems[c.id]).filter(Boolean);
  if (active.length === 0) {
    return {
      score: 0,
      label: 'Start Styling',
      reasons: ['Pick an anchor piece to build a curated look around it.'],
    };
  }

  const profiles = {
    top: getPieceProfile(outfitItems.top),
    outerwear: getPieceProfile(outfitItems.outerwear),
    bottom: getPieceProfile(outfitItems.bottom),
    shoes: getPieceProfile(outfitItems.shoes),
    accessory: getPieceProfile(outfitItems.accessory),
  };

  let score = 70;
  const candidateReasons = [];

  // 1. Color Harmony & 3-Color Rule
  const distinctColors = new Set();
  const accentColors = new Set();
  const tones = new Set();

  for (const item of active) {
    const p = getPieceProfile(item);
    if (!p) continue;
    const baseColor = p.color === 'Blue Denim' ? 'Blue' : p.color;
    distinctColors.add(baseColor);
    tones.add(p.tone);
    const meta = COLOR_META[p.color];
    if (meta && !meta.isNeutral) {
      accentColors.add(baseColor);
    }
  }

  if (distinctColors.size <= 3) {
    score += 11;
    if (accentColors.size === 1) {
      const [accent] = [...accentColors];
      candidateReasons.push({
        priority: 10,
        text: `3-Color Rule: crisp neutral base elevated by a subtle ${accent.toLowerCase()} accent.`,
      });
    } else if (accentColors.size === 0) {
      candidateReasons.push({
        priority: 9,
        text: `Cohesive tonal palette (${[...distinctColors].join(' & ')}) keeps the look refined.`,
      });
    } else {
      candidateReasons.push({
        priority: 8,
        text: `Balanced ${distinctColors.size}-color palette follows the classic capsule 3-color rule.`,
      });
    }
  } else if (distinctColors.size === 4) {
    score += 4;
  } else {
    score -= 6;
  }

  // Reward classic warm-neutral + black/white harmony or denim pairing
  if (distinctColors.has('Brown') && (distinctColors.has('Black') || distinctColors.has('Cream') || distinctColors.has('White'))) {
    score += 3;
  }
  if (accentColors.size >= 2) {
    score -= 7;
  }

  // 2. Proportion & Silhouette Balance
  const topSil = profiles.top?.silhouette;
  const outerSil = profiles.outerwear?.silhouette;
  const botSil = profiles.bottom?.silhouette;
  const shoeSil = profiles.shoes?.silhouette;

  if ((topSil === 'fitted' || outerSil === 'cropped') && (botSil === 'wide' || botSil === 'midi')) {
    score += 8;
    candidateReasons.push({
      priority: 10,
      text:
        outerSil === 'cropped'
          ? 'Proportion balance: cropped outerwear frames the high-waisted silhouette.'
          : 'Fitted + wide proportion balance elongates the frame effortlessly.',
    });
  } else if (topSil === 'voluminous' && (botSil === 'wide' || botSil === 'midi')) {
    score += 6;
    candidateReasons.push({
      priority: 8,
      text: 'Editorial volume play pairs sculptural sleeves with a grounded lower silhouette.',
    });
  } else if (topSil && botSil) {
    score += 4;
  }

  // 3. Style Cohesion
  const styleCounts = { Casual: 0, Streetwear: 0, Evening: 0 };
  for (const item of active) {
    for (const st of item.styles || []) {
      if (styleCounts[st] !== undefined) styleCounts[st] += 1;
    }
  }
  const sharedStyles = Object.entries(styleCounts)
    .filter(([, count]) => count === active.length)
    .map(([st]) => st);

  if (sharedStyles.length > 0) {
    score += 7;
    candidateReasons.push({
      priority: 9,
      text: `Unified ${sharedStyles[0].toLowerCase()} energy across every piece in the look.`,
    });
  } else {
    const bestOverlap = Math.max(...Object.values(styleCounts));
    if (bestOverlap >= active.length - 1) {
      score += 3;
    } else {
      score -= 6;
    }
  }

  // Formality check between bottom and shoes
  if (profiles.bottom && profiles.shoes) {
    const diff = Math.abs(profiles.bottom.formality - profiles.shoes.formality);
    if (diff <= 1.2) {
      score += 3;
    } else if (diff >= 1.8) {
      score -= 8;
    }
  }

  // 4. Texture & Layering Contrast
  const textures = new Set(active.map((i) => getPieceProfile(i)?.texture).filter(Boolean));
  if (profiles.outerwear && textures.size >= 2) {
    score += 4;
    if (profiles.outerwear.texture === 'leather' && (profiles.top?.texture === 'lace' || profiles.bottom?.texture === 'speckled' || profiles.bottom?.texture === 'lace')) {
      candidateReasons.push({
        priority: 9,
        text: 'Texture contrast: structured leather adds edge to softer feminine details.',
      });
    } else if (profiles.outerwear.texture === 'knit') {
      candidateReasons.push({
        priority: 8,
        text: 'Soft knit layering adds warmth and dimensional texture.',
      });
    } else {
      candidateReasons.push({
        priority: 7,
        text: 'Intentional layering creates depth from shoulders to hem.',
      });
    }
  } else if (profiles.accessory) {
    score += 2;
    if (profiles.accessory.silhouette === 'statement') {
      candidateReasons.push({
        priority: 8,
        text: 'Statement accessory draws the eye up and completes the editorial finish.',
      });
    } else {
      candidateReasons.push({
        priority: 6,
        text: 'Sleek finishing accent ties the silhouette together.',
      });
    }
  }

  // Slight shoe grounding note as fallback reason
  if (shoeSil === 'sleek' && profiles.bottom?.formality >= 2.2) {
    candidateReasons.push({
      priority: 6,
      text: 'Sleek flats refine the silhouette for polished day-to-night wear.',
    });
  } else if (shoeSil === 'chunky' && profiles.bottom?.texture === 'denim') {
    candidateReasons.push({
      priority: 6,
      text: 'Chunky sneakers balance the wide-leg denim for effortless off-duty polish.',
    });
  }

  // Curated Lookbook signature boost
  const pieceIds = {
    top: outfitItems.top?.id || null,
    outerwear: outfitItems.outerwear?.id || null,
    bottom: outfitItems.bottom?.id || null,
    shoes: outfitItems.shoes?.id || null,
    accessory: outfitItems.accessory?.id || null,
  };
  if (LOOKBOOK_SIGNATURES.has(getOutfitSignature(pieceIds))) {
    score += 4;
  }

  const finalScore = Math.max(58, Math.min(99, Math.round(score)));

  // Pick top 3 distinct reasons
  const reasons = candidateReasons
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 3)
    .map((r) => r.text);

  if (reasons.length < 2) {
    reasons.push('Versatile capsule pieces designed to mix cleanly across occasions.');
  }

  let label = 'Bold Mix';
  if (finalScore >= 91) label = 'Editorial Match';
  else if (finalScore >= 82) label = 'Great Match';
  else if (finalScore >= 73) label = 'Smart Pair';

  return { score: finalScore, label, reasons };
}

/**
 * Generates a high-scoring outfit anchored around 1 chosen piece.
 * Respects lockedSlots, styleFilter, sourceFilter, and previousSignature.
 */
export function generateOutfitAroundPiece(anchorItem, availableItems, options = {}) {
  const {
    currentOutfit = {},
    lockedSlots = {},
    styleFilter = 'All',
    sourceFilter = 'all',
    previousSignature = '',
  } = options;

  const itemsById = new Map(availableItems.map((i) => [i.id, i]));

  const getPool = (categoryId) => {
    // If this is the anchor slot, lock strictly to anchorItem
    if (anchorItem && anchorItem.category === categoryId) {
      return [anchorItem];
    }

    // If user locked another slot and it currently has a valid value, keep it
    if (lockedSlots[categoryId]) {
      const existingId = currentOutfit[categoryId];
      if (existingId && itemsById.has(existingId)) {
        return [itemsById.get(existingId)];
      }
      if (!existingId && CATEGORIES.find((c) => c.id === categoryId)?.optional) {
        return [null];
      }
    }

    const filtered = availableItems.filter((item) => {
      if (item.category !== categoryId) return false;
      if (sourceFilter === 'lookbook' && !item.isLookbook) return false;
      if (sourceFilter === 'custom' && item.isLookbook) return false;
      if (styleFilter !== 'All' && !(item.styles || []).includes(styleFilter)) return false;
      return true;
    });

    const fallback = availableItems.filter((item) => item.category === categoryId);
    const pool = filtered.length > 0 ? filtered : fallback;

    const isOptional = CATEGORIES.find((c) => c.id === categoryId)?.optional;
    if (isOptional) {
      return [null, ...pool];
    }
    return pool.length > 0 ? pool : [null];
  };

  const pools = {
    top: getPool('top'),
    outerwear: getPool('outerwear'),
    bottom: getPool('bottom'),
    shoes: getPool('shoes'),
    accessory: getPool('accessory'),
  };

  // Build candidate combinations (cap pool sizes if user uploaded many items)
  const cap = (arr, limit) => {
    if (arr.length <= limit) return arr;
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, limit);
  };

  const tops = cap(pools.top, 6);
  const outers = cap(pools.outerwear, 5);
  const bottoms = cap(pools.bottom, 6);
  const shoesList = cap(pools.shoes, 4);
  const accs = cap(pools.accessory, 4);

  const candidates = [];

  for (const top of tops) {
    for (const outerwear of outers) {
      for (const bottom of bottoms) {
        for (const shoes of shoesList) {
          for (const accessory of accs) {
            const comboItems = { top, outerwear, bottom, shoes, accessory };
            const pieces = {
              top: top?.id || null,
              outerwear: outerwear?.id || null,
              bottom: bottom?.id || null,
              shoes: shoes?.id || null,
              accessory: accessory?.id || null,
            };
            const signature = getOutfitSignature(pieces);
            const evaluation = evaluateOutfitMatch(comboItems);
            candidates.push({ pieces, evaluation, signature });
          }
        }
      }
    }
  }

  if (candidates.length === 0) {
    return {
      pieces: { ...currentOutfit },
      evaluation: evaluateOutfitMatch({}),
      signature: previousSignature,
    };
  }

  // Prefer fresh outfits not matching previousSignature
  const fresh = candidates.filter((c) => c.signature !== previousSignature);
  const poolToRank = fresh.length > 0 ? fresh : candidates;

  poolToRank.sort((a, b) => b.evaluation.score - a.evaluation.score);

  const bestScore = poolToRank[0].evaluation.score;
  // Pick randomly from top tier (within 4 points of best, up to 6 candidates) for editorial variety
  const topTier = poolToRank
    .filter((c) => c.evaluation.score >= bestScore - 4)
    .slice(0, 6);

  return topTier[Math.floor(Math.random() * topTier.length)];
}
