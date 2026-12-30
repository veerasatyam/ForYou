import { create } from 'zustand'

// tiny shared state for UI <-> 3D. Per-frame values live in refs/uniforms, never here.
export const useValley = create((set) => ({
  ready: false,        // 3D scene mounted
  started: false,      // intro flight finished
  mode: 'day',         // 'day' | 'dusk' | 'night'
  scrolled: 0.17,      // 0..1 journey progress (coarse, for the UI)
  focus: null,         // { name, latin, note, position } while exploring a flower
  sound: false,
  set: (p) => set(p),
  toggleDayNight: () => set((s) => ({ mode: s.mode === 'night' ? 'day' : 'night' })),
}))

// Botanical details for clickable flowers across all layers
export const FLOWER_INFO = {
  rose: {
    name: 'Garden Rose',
    latin: 'Rosa × hybrida',
    day: 'Velvet petals warming in the golden afternoon light.',
    night: 'Its twilight twin glows softly like spun amber under the moon.',
  },
  peony: {
    name: 'Peony',
    latin: 'Paeonia lactiflora',
    day: 'Lush layered blooms heavy with sweet garden fragrance.',
    night: 'Edges lit from within as fireflies drift between its petals.',
  },
  tulip: {
    name: 'Tulip',
    latin: 'Tulipa gesneriana',
    day: 'Cupped silhouettes lifting straight toward the low sun.',
    night: 'Transformed into a tiny translucent lantern in the cool air.',
  },
  ranunculus: {
    name: 'Ranunculus',
    latin: 'Ranunculus asiaticus',
    day: 'Paper-thin concentric swirls catching every ray of light.',
    night: 'Spiral petals shimmering quietly as darkness settles over the valley.',
  },
  marigold: {
    name: 'Marigold',
    latin: 'Tagetes erecta',
    day: 'Bright saffron bursts glowing against deep meadow greens.',
    night: 'A warm ember holding onto the memory of the sunset.',
  },
  lotus: {
    name: 'Lotus',
    latin: 'Nelumbo nucifera',
    day: 'Serene open petals floating above the swaying grass.',
    night: 'Radiates a calm pale luminescence beneath the rising moon.',
  },
  lavender: {
    name: 'Lavender',
    latin: 'Lavandula angustifolia',
    day: 'Breezy violet spikes bending gracefully with every gust.',
    night: 'Softly glowing tips swaying to the rhythm of night crickets.',
  },
  mogra: {
    name: 'Mogra (Jasmine)',
    latin: 'Jasminum sambac',
    day: 'Crisp star-shaped blossoms tucked among dark green leaves.',
    night: 'Most alive after dusk, glowing pearl-white in the moonlight.',
  },
  poppy: {
    name: 'Corn Poppy',
    latin: 'Papaver rhoeas',
    day: 'Delicate papery cups translucent against the golden sky.',
    night: 'Rests in muted twilight blues while night flowers awaken.',
  },
  cosmos: {
    name: 'Garden Cosmos',
    latin: 'Cosmos bipinnatus',
    day: 'Airy petals bobbing high on slender dancing stems.',
    night: 'Silhouetted gently against the starry horizon.',
  },
  moonflower: {
    name: 'Moonflower',
    latin: 'Ipomoea alba',
    day: 'Tightly furled in daylight, waiting patiently for the moon.',
    night: 'Unfurls its luminous white trumpet as darkness deepens.',
  },
  brahma_kamal: {
    name: 'Brahma Kamal',
    latin: 'Saussurea obvallata',
    day: 'A quiet closed bud hidden along the winding meadow path.',
    night: 'Opens only at night, radiating a rare pale-silver glow.',
  },
  raat_ki_rani: {
    name: 'Raat ki Rani',
    latin: 'Cestrum nocturnum',
    day: 'Holds its breath under the sun among quiet green foliage.',
    night: 'Queen of the night — softly lit star clusters in the breeze.',
  },
  biolum: {
    name: 'Starlight Bloom',
    latin: 'Flora luminis',
    day: 'Subtle crystalline petals nestled deep in the grass.',
    night: 'Shines with vibrant bioluminescent fire through the dark.',
  },
}

// per-frame shared values (no React re-renders)
export const live = {
  time: 0,
  pointer: { x: 0, y: -100, z: 0, active: 0 },
  flowerHeads: [],     // [{ x, y, z, type, s }] — butterflies land on these, clicks pick them
  headSets: {},        // flowerHeads is the union of these (3D, photo, daynight, night flowers)
}
export function setHeads(key, list) {
  live.headSets[key] = list
  live.flowerHeads = Object.values(live.headSets).flat()
}
