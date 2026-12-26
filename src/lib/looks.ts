// Dhanak's own product pictures and words, used while the portal has none of its own for a product.
// The first prototype was filled with borrowed photos; those two files are never shown.
// A new photo or description added in the portal wins over what is here.
const BORROWED = /(BANGLE1|JHUMKA1)\.png$/i;

interface Look {
    slug: string;
    color: string;
    description: string;
    materials: string;
}

const LOOKS: Record<string, Look> = {
    'dhanak-1': {
        slug: 'phool-jhumka',
        color: 'bg-brand-magenta',
        description: 'A pink flower sits at the ear, and a golden bell swings below it with a fringe of pearls.',
        materials: 'Gold tone, pink and ruby red stones, pearl beads',
    },
    'dhanak-2': {
        slug: 'zari-choker',
        color: 'bg-brand-coral',
        description: 'A wide collar of green and ivory stones, closed by a red flower and a row of small drops.',
        materials: 'Gold tone, green, ivory and red stones, pearl beads',
    },
    'dhanak-3': {
        slug: 'tikka-gota',
        color: 'bg-brand-magenta',
        description: 'An ivory flower for the forehead, held by three beaded strands and edged with coloured drops.',
        materials: 'Gold tone, ivory, pink and green stones, pearl beads',
    },
    'dhanak-4': {
        slug: 'meena-bangle',
        color: 'bg-brand-yellow',
        description: 'Three bangles in turquoise, red and blue, each dotted with small raised flowers.',
        materials: 'Enamel colours, gold tone edges, small stones',
    },
    'dhanak-5': {
        slug: 'chand-bali',
        color: 'bg-brand-turquoise',
        description: 'A golden crescent moon set with turquoise and ivory stones, a flower at its heart and pearls along its edge.',
        materials: 'Gold tone, turquoise and ivory stones, pearl beads',
    },
    'dhanak-6': {
        slug: 'mala-necklace',
        color: 'bg-brand-turquoise',
        description: 'Three strands of beads in every colour of the rainbow, meeting at a pink flower.',
        materials: 'Coloured beads, pearl beads, gold tone spacers',
    },
    'dhanak-7': {
        slug: 'rani-haar',
        color: 'bg-brand-magenta',
        description: 'A long queen\'s necklace: three pearl strands, four small flowers and one large red flower with green drops.',
        materials: 'Gold tone, red and green stones, pearl beads',
    },
};

interface FromPortal {
    id: string;
    img?: string | null;
    images?: string[] | null;
    description?: string | null;
    materials?: string | null;
}

/** What to show for a product: the portal's own photos and words first, then ours. */
export function lookOf(p: FromPortal) {
    const look = LOOKS[p.id];
    const own = [...(p.images ?? []), p.img ?? ''].filter((src) => src && !BORROWED.test(src));
    const ours = look ? [`/products/${look.slug}.webp`, `/products/${look.slug}-2.webp`] : [];
    return {
        gallery: own.length ? Array.from(new Set(own)) : ours,
        description: p.description || look?.description || '',
        materials: p.materials || look?.materials || '',
        color: look?.color,
    };
}
