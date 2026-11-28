const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const artwork = {
  slug: 'maternal-radiance-azure-backcarry',
  title: 'Maternal Radiance: The Sacred Back-Carry in Azure & Pearls',
  department: 'ART',
  category: 'ORIGINAL_PAINTING',
  productType: 'ORIGINAL',
  editionSize: null,
  description:
    'A luminous, heartwarming mixed-media masterwork celebrating the enduring tradition of African maternal bonding and babywearing (the back-carry). Against an electric royal azure felted ground, a radiant mother gently cradles her smiling toddler strapped securely to her back. The child peeks over her shoulder with an infectious grin, radiating joy, security, and pure contentment.\n\nThe mother\'s garment and carrier wrap are sculpted with hundreds of dimensional, hand-applied white pearl beads and textured ochre-yellow mineral relief that catch ambient daylight with tactile brilliance. Executed with sculpted sand-and-mineral impasto across the figures\' expressive skin tones, this work honors the sacred, generational rhythm of maternal care.\n\nDesigned as the companion piece to "Maternal Devotion: The Sacred Embrace in Emerald Mosaic", this original 1-of-1 statement canvas is hand-signed by Nkem Agbo, framed in handcrafted natural oak, and delivered with an authenticated studio certificate of provenance and museum white-glove packaging.',
  medium:
    'High-relief mixed-media collage, hand-sewn pearl beads, mineral impasto relief, and authentic woven textile on royal azure felted canvas, presented in a natural oak timber frame',
  materials:
    'Hand-applied white spherical pearls and seed beads, textured ochre-gold carrier wrap, mineral sand impasto, artist acrylics and oil pastels on stretched cobalt azure felt linen, solid natural oak floater frame',
  year: 2026,
  widthCm: 100,
  heightCm: 100,
  depthCm: 4.5,
  weightKg: 6.8,
  orientation: 'SQUARE',
  price: 50000000, // ₦500,000 NGN (500,000 * 100 kobo)
  currency: 'NGN',
  stock: 1,
  status: 'PUBLISHED',
  featured: true,
  isSample: true,
  enquiryOnly: false,
  shippingClass: 'FRAGILE',
  images: [
    {
      url: '/images/catalogue/maternal-radiance-azure-backcarry-room.jpg',
      alt: 'Maternal Radiance: The Sacred Back-Carry in Azure & Pearls displayed in contemporary living room interior',
      position: 0,
    },
    {
      url: '/images/catalogue/maternal-radiance-azure-backcarry.jpg',
      alt: 'Maternal Radiance: The Sacred Back-Carry in Azure & Pearls framed in natural oak by Nkem Agbo',
      position: 1,
    },
    {
      url: '/images/catalogue/maternal-radiance-azure-backcarry-canvas.jpg',
      alt: 'Maternal Radiance: The Sacred Back-Carry in Azure & Pearls pure canvas detail view',
      position: 2,
    },
    {
      url: '/images/catalogue/maternal-radiance-azure-backcarry-process.jpg',
      alt: 'Artist Nkem Agbo hand-applying dimensional pearl beadwork in studio',
      position: 3,
    },
  ],
};

async function updateDb(dbPath) {
  console.log(`Updating database at: ${dbPath}`);
  const client = new PrismaClient({
    datasources: {
      db: {
        url: `file:${dbPath}`,
      },
    },
  });

  try {
    const nkem = await client.artist.findFirst({
      where: { slug: 'nkem-agbo' },
    });

    if (!nkem) {
      console.warn('Artist Nkem Agbo not found in', dbPath);
      return;
    }

    const col = await client.collection.findFirst({
      where: { slug: 'ancestral-rhythms' },
    });

    // We set consecutive timestamps so maternal-radiance and maternal-devotion sit directly together at the top of the collection
    const now = new Date();
    const companionTime = new Date(now.getTime() - 10000); // 10 seconds before

    // Ensure companion artwork exists and update its timestamp
    const companion = await client.product.findUnique({
      where: { slug: 'maternal-devotion-emerald-mosaic' },
    });
    if (companion) {
      await client.product.update({
        where: { id: companion.id },
        data: {
          createdAt: companionTime,
          updatedAt: companionTime,
        },
      });
    }

    const existing = await client.product.findUnique({
      where: { slug: artwork.slug },
    });

    const productData = {
      slug: artwork.slug,
      title: artwork.title,
      department: artwork.department,
      category: artwork.category,
      productType: artwork.productType,
      editionSize: artwork.editionSize,
      description: artwork.description,
      medium: artwork.medium,
      materials: artwork.materials,
      year: artwork.year,
      widthCm: artwork.widthCm,
      heightCm: artwork.heightCm,
      depthCm: artwork.depthCm,
      weightKg: artwork.weightKg,
      orientation: artwork.orientation,
      price: artwork.price,
      currency: artwork.currency,
      stock: artwork.stock,
      status: artwork.status,
      featured: artwork.featured,
      isSample: artwork.isSample,
      enquiryOnly: artwork.enquiryOnly,
      shippingClass: artwork.shippingClass,
      artistId: nkem.id,
      createdAt: now,
      updatedAt: now,
    };

    if (existing) {
      await client.productImage.deleteMany({
        where: { productId: existing.id },
      });
      await client.product.update({
        where: { id: existing.id },
        data: {
          ...productData,
          collections: col ? { set: [{ id: col.id }] } : undefined,
          images: {
            create: artwork.images,
          },
        },
      });
      console.log(`[OK] Updated ${artwork.slug} -> ₦${(artwork.price / 100).toLocaleString()} in ${dbPath}`);
    } else {
      await client.product.create({
        data: {
          ...productData,
          collections: col ? { connect: [{ id: col.id }] } : undefined,
          images: {
            create: artwork.images,
          },
        },
      });
      console.log(`[OK] Created ${artwork.slug} -> ₦${(artwork.price / 100).toLocaleString()} in ${dbPath}`);
    }
  } finally {
    await client.$disconnect();
  }
}

async function main() {
  const prismaDb = path.resolve(__dirname, '../prisma/dev.db');
  const rootDb = path.resolve(__dirname, '../dev.db');

  if (fs.existsSync(prismaDb)) {
    await updateDb(prismaDb);
  }
  if (fs.existsSync(rootDb)) {
    await updateDb(rootDb);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
