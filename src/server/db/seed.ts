/**
 * Seed script for Diamonday product catalog.
 * Run: npx tsx src/server/db/seed.ts
 */
import { db } from './client.js';
import { categories, products } from './schema.js';

const categoryData = [
  { slug: 'earrings', name: 'Earrings', description: 'Diamond & gold earrings — studs, hoops, jhumkas, drops', image: '/airo-assets/images/pages/home/category-earrings', displayOrder: 1 },
  { slug: 'rings', name: 'Rings', description: 'Solitaire, cocktail, eternity & engagement rings', image: '/airo-assets/images/pages/home/category-rings', displayOrder: 2 },
  { slug: 'necklaces', name: 'Necklaces', description: 'Pendants, chains, layered & statement necklaces', image: '/airo-assets/images/pages/home/category-necklaces', displayOrder: 3 },
  { slug: 'bracelets', name: 'Bracelets', description: 'Tennis, charm, chain & delicate bracelets', image: '/airo-assets/images/pages/home/category-bracelets', displayOrder: 4 },
  { slug: 'bangles', name: 'Bangles', description: 'Classic, diamond-set & stackable bangles', image: '/airo-assets/images/pages/home/category-bangles', displayOrder: 5 },
  { slug: 'anklets', name: 'Anklets', description: 'Delicate gold & diamond anklets', image: '/airo-assets/images/pages/home/category-earrings', displayOrder: 6 },
  { slug: 'toe-rings', name: 'Toe Rings', description: 'Traditional & contemporary gold toe rings', image: '/airo-assets/images/pages/home/category-rings', displayOrder: 7 },
  { slug: 'kamarbandh', name: 'Kamarbandh', description: 'Waist chains & kamarbandh in gold & diamonds', image: '/airo-assets/images/pages/home/category-bracelets', displayOrder: 8 },
  { slug: 'armlets', name: 'Armlets', description: 'Bajubandh & armlets in gold & gemstones', image: '/airo-assets/images/pages/home/category-bangles', displayOrder: 9 },
  { slug: 'body-chains', name: 'Body Chains', description: 'Elegant body chains for every occasion', image: '/airo-assets/images/pages/home/category-necklaces', displayOrder: 10 },
  { slug: 'mangalsutra', name: 'Mangalsutra', description: 'Modern & traditional mangalsutra designs', image: '/airo-assets/images/pages/home/category-mangalsutra', displayOrder: 11 },
  { slug: 'nose-pins', name: 'Nose Pins', description: 'Diamond & gold nose pins & nose rings', image: '/airo-assets/images/pages/home/category-earrings', displayOrder: 12 },
  { slug: 'sets', name: 'Sets', description: 'Matching jewellery sets for every occasion', image: '/airo-assets/images/pages/home/category-bridal', displayOrder: 13 },
  { slug: 'gemstone', name: 'Gemstone', description: 'Ruby, emerald, sapphire & coloured gemstone jewellery', image: '/airo-assets/images/pages/home/category-gemstone', displayOrder: 14 },
  { slug: 'bridal', name: 'Bridal', description: 'Complete bridal jewellery collections', image: '/airo-assets/images/pages/home/category-bridal', displayOrder: 15 },
  { slug: 'personalized', name: 'Personalized', description: 'Custom name plates, initials & bespoke pieces', image: '/airo-assets/images/pages/home/category-necklaces', displayOrder: 16 },
];

const productData = [
  // EARRINGS
  { slug: 'classic-diamond-stud-earrings', name: 'Classic Diamond Stud Earrings', description: 'Timeless four-prong solitaire diamond studs in 18K gold. A wardrobe essential that transitions effortlessly from boardroom to evening.', categorySlug: 'earrings', basePrice: '28500', originalPrice: '32000', goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '0.500', diamondQuality: 'VS1-F', metalWeight: '1.800', availablePurities: ['14K', '18K'], availableColours: ['Yellow', 'White', 'Rose'], images: ['/airo-assets/images/pages/home/product-1'], badge: 'Best Seller', isNewArrival: false, isBestSeller: true, isFeatured: true, popularity: 95 },
  { slug: 'gold-hoop-earrings-diamond', name: 'Diamond-Set Gold Hoops', description: 'Sleek 18K gold hoops with a continuous row of brilliant-cut diamonds. Modern, minimal, endlessly wearable.', categorySlug: 'earrings', basePrice: '34200', originalPrice: null, goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '0.350', diamondQuality: 'VS2-G', metalWeight: '3.200', availablePurities: ['14K', '18K'], availableColours: ['Yellow', 'White', 'Rose'], images: ['/airo-assets/images/pages/home/product-5'], badge: 'New', isNewArrival: true, isBestSeller: false, isFeatured: false, popularity: 72 },
  { slug: 'diamond-drop-earrings-elegant', name: 'Cascade Diamond Drop Earrings', description: 'Graceful drop earrings featuring a graduated cascade of brilliant diamonds in 18K white gold.', categorySlug: 'earrings', basePrice: '52000', originalPrice: '58000', goldPurity: '18K', goldColour: 'White', diamondCarat: '0.750', diamondQuality: 'VS1-E', metalWeight: '2.500', availablePurities: ['18K'], availableColours: ['White', 'Yellow'], images: ['/airo-assets/images/pages/home/product-12'], badge: 'New', isNewArrival: true, isBestSeller: false, isFeatured: false, popularity: 68 },
  { slug: 'diamond-jhumka-earrings', name: 'Royal Diamond Jhumka', description: 'A contemporary take on the classic jhumka — 18K gold with a pavé diamond dome and delicate gold fringe.', categorySlug: 'earrings', basePrice: '45800', originalPrice: null, goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '0.600', diamondQuality: 'SI1-G', metalWeight: '5.200', availablePurities: ['14K', '18K'], availableColours: ['Yellow'], images: ['/airo-assets/images/pages/home/product-9'], badge: 'Bestseller', isNewArrival: false, isBestSeller: true, isFeatured: true, popularity: 88 },

  // RINGS
  { slug: 'solitaire-diamond-ring', name: 'Solitaire Diamond Ring', description: 'A breathtaking 0.5ct round brilliant diamond in a classic six-prong 18K gold setting. The ultimate symbol of love.', categorySlug: 'rings', basePrice: '65000', originalPrice: '72000', goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '0.500', diamondQuality: 'VS1-F', metalWeight: '2.800', availablePurities: ['14K', '18K'], availableColours: ['Yellow', 'White', 'Rose'], availableSizes: ['5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'], images: ['/airo-assets/images/pages/home/product-2'], badge: 'Best Seller', isNewArrival: false, isBestSeller: true, isFeatured: true, popularity: 98 },
  { slug: 'diamond-cocktail-ring', name: 'Floral Diamond Cocktail Ring', description: 'A statement cocktail ring featuring a central diamond surrounded by a floral halo of brilliant-cut stones.', categorySlug: 'rings', basePrice: '78500', originalPrice: null, goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '1.200', diamondQuality: 'VS2-G', metalWeight: '4.500', availablePurities: ['18K'], availableColours: ['Yellow', 'White', 'Rose'], availableSizes: ['5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'], images: ['/airo-assets/images/pages/home/product-6'], badge: 'New', isNewArrival: true, isBestSeller: false, isFeatured: false, popularity: 74 },
  { slug: 'diamond-eternity-band', name: 'Diamond Eternity Band', description: 'A full eternity band set with perfectly matched brilliant-cut diamonds in 18K gold. Stackable perfection.', categorySlug: 'rings', basePrice: '42000', originalPrice: '48000', goldPurity: '18K', goldColour: 'White', diamondCarat: '0.800', diamondQuality: 'VS1-F', metalWeight: '2.200', availablePurities: ['14K', '18K'], availableColours: ['Yellow', 'White', 'Rose'], availableSizes: ['5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'], images: ['/airo-assets/images/pages/home/product-10'], badge: 'Best Seller', isNewArrival: false, isBestSeller: true, isFeatured: false, popularity: 91 },
  { slug: 'emerald-gemstone-ring', name: 'Emerald & Diamond Ring', description: 'A vivid Colombian emerald centre stone flanked by brilliant-cut diamonds in 18K yellow gold.', categorySlug: 'rings', basePrice: '95000', originalPrice: null, goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '0.400', diamondQuality: 'VS2-G', gemstoneType: 'Emerald', gemstoneCarat: '1.500', metalWeight: '3.800', availablePurities: ['18K'], availableColours: ['Yellow'], availableSizes: ['5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'], images: ['/airo-assets/images/pages/home/product-13'], badge: 'New', isNewArrival: true, isBestSeller: false, isFeatured: false, popularity: 65 },

  // NECKLACES
  { slug: 'diamond-pendant-necklace', name: 'Solitaire Diamond Pendant', description: 'A single brilliant-cut diamond suspended on a delicate 18K gold chain. Effortless everyday luxury.', categorySlug: 'necklaces', basePrice: '38500', originalPrice: '44000', goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '0.300', diamondQuality: 'VS1-F', metalWeight: '2.100', availablePurities: ['14K', '18K'], availableColours: ['Yellow', 'White', 'Rose'], images: ['/airo-assets/images/pages/home/product-3'], badge: 'Best Seller', isNewArrival: false, isBestSeller: true, isFeatured: true, popularity: 93 },
  { slug: 'diamond-chain-necklace-layered', name: 'Layered Diamond Chain Necklace', description: 'Three delicate 18K gold chains at varying lengths, each set with brilliant-cut diamonds. The art of layering, perfected.', categorySlug: 'necklaces', basePrice: '62000', originalPrice: null, goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '0.600', diamondQuality: 'VS2-G', metalWeight: '4.800', availablePurities: ['14K', '18K'], availableColours: ['Yellow', 'White', 'Rose'], images: ['/airo-assets/images/pages/home/product-14'], badge: 'New', isNewArrival: true, isBestSeller: false, isFeatured: false, popularity: 70 },
  { slug: 'diamond-bridal-necklace-set', name: 'Bridal Diamond Necklace Set', description: 'A grand bridal necklace with matching earrings — intricate 18K gold work with brilliant-cut diamonds throughout.', categorySlug: 'necklaces', basePrice: '285000', originalPrice: '320000', goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '5.000', diamondQuality: 'VS1-F', metalWeight: '28.000', availablePurities: ['18K'], availableColours: ['Yellow'], images: ['/airo-assets/images/pages/home/product-16'], badge: 'Bridal', isNewArrival: false, isBestSeller: true, isFeatured: true, popularity: 85 },

  // BRACELETS
  { slug: 'diamond-bracelet-delicate', name: 'Delicate Diamond Bracelet', description: 'A whisper-thin 18K gold bracelet set with a single row of brilliant-cut diamonds. Understated luxury.', categorySlug: 'bracelets', basePrice: '32000', originalPrice: '36500', goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '0.400', diamondQuality: 'VS2-G', metalWeight: '2.600', availablePurities: ['14K', '18K'], availableColours: ['Yellow', 'White', 'Rose'], images: ['/airo-assets/images/pages/home/product-4'], badge: 'Best Seller', isNewArrival: false, isBestSeller: true, isFeatured: true, popularity: 89 },
  { slug: 'diamond-tennis-bracelet', name: 'Classic Tennis Bracelet', description: 'The iconic tennis bracelet — a continuous line of brilliant-cut diamonds in a four-prong 18K gold setting.', categorySlug: 'bracelets', basePrice: '125000', originalPrice: null, goldPurity: '18K', goldColour: 'White', diamondCarat: '3.000', diamondQuality: 'VS1-F', metalWeight: '8.500', availablePurities: ['18K'], availableColours: ['White', 'Yellow'], images: ['/airo-assets/images/pages/home/product-11'], badge: 'New', isNewArrival: true, isBestSeller: false, isFeatured: false, popularity: 78 },

  // BANGLES
  { slug: 'diamond-bangle-indian', name: 'Diamond Kangan Bangle', description: 'A classic Indian bangle in 18K gold with a continuous pavé diamond setting. Wear alone or stack.', categorySlug: 'bangles', basePrice: '58000', originalPrice: '65000', goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '1.000', diamondQuality: 'VS2-G', metalWeight: '8.200', availablePurities: ['14K', '18K'], availableColours: ['Yellow'], availableSizes: ['2/2', '2/4', '2/6', '2/8', '2/10', '2/12'], images: ['/airo-assets/images/pages/home/product-15'], badge: 'Best Seller', isNewArrival: false, isBestSeller: true, isFeatured: false, popularity: 82 },

  // MANGALSUTRA
  { slug: 'modern-diamond-mangalsutra', name: 'Modern Diamond Mangalsutra', description: 'A contemporary mangalsutra that redefines tradition — 18K gold with brilliant-cut diamonds and a sleek black bead chain.', categorySlug: 'mangalsutra', basePrice: '48500', originalPrice: '54000', goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '0.500', diamondQuality: 'VS1-G', metalWeight: '4.500', availablePurities: ['14K', '18K'], availableColours: ['Yellow'], images: ['/airo-assets/images/pages/home/product-7'], badge: 'Best Seller', isNewArrival: false, isBestSeller: true, isFeatured: true, popularity: 90 },

  // NOSE PINS
  { slug: 'diamond-nose-pin-stud', name: 'Diamond Nose Pin', description: 'A single brilliant-cut diamond in a delicate 18K gold setting. The perfect everyday nose pin.', categorySlug: 'nose-pins', basePrice: '8500', originalPrice: '9800', goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '0.050', diamondQuality: 'VS1-F', metalWeight: '0.300', availablePurities: ['14K', '18K'], availableColours: ['Yellow', 'White', 'Rose'], images: ['/airo-assets/images/pages/home/product-8'], badge: 'Best Seller', isNewArrival: false, isBestSeller: true, isFeatured: false, popularity: 87 },

  // GEMSTONE
  { slug: 'ruby-diamond-ring', name: 'Ruby & Diamond Ring', description: 'A vivid Burmese ruby flanked by brilliant-cut diamonds in 18K yellow gold. Passion, perfected.', categorySlug: 'gemstone', basePrice: '88000', originalPrice: null, goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '0.350', diamondQuality: 'VS2-G', gemstoneType: 'Ruby', gemstoneCarat: '1.200', metalWeight: '3.500', availablePurities: ['18K'], availableColours: ['Yellow'], availableSizes: ['5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18', '19', '20'], images: ['/airo-assets/images/pages/home/product-13'], badge: 'New', isNewArrival: true, isBestSeller: false, isFeatured: false, popularity: 62 },
  { slug: 'sapphire-diamond-necklace', name: 'Blue Sapphire Pendant', description: 'A Ceylon blue sapphire pendant with a diamond halo in 18K white gold. Royally inspired.', categorySlug: 'gemstone', basePrice: '72000', originalPrice: '80000', goldPurity: '18K', goldColour: 'White', diamondCarat: '0.280', diamondQuality: 'VS1-F', gemstoneType: 'Sapphire', gemstoneCarat: '1.000', metalWeight: '2.800', availablePurities: ['18K'], availableColours: ['White'], images: ['/airo-assets/images/pages/home/product-3'], badge: '', isNewArrival: false, isBestSeller: false, isFeatured: false, popularity: 58 },

  // BRIDAL
  { slug: 'bridal-diamond-set-grand', name: 'Grand Bridal Diamond Set', description: 'The complete bridal statement — necklace, earrings, maang tikka & bangles in 18K gold with 8ct of brilliant diamonds.', categorySlug: 'bridal', basePrice: '485000', originalPrice: '540000', goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '8.000', diamondQuality: 'VS1-F', metalWeight: '55.000', availablePurities: ['18K'], availableColours: ['Yellow'], images: ['/airo-assets/images/pages/home/product-16'], badge: 'Bridal', isNewArrival: false, isBestSeller: true, isFeatured: true, popularity: 80 },

  // SETS
  { slug: 'diamond-set-earrings-pendant', name: 'Diamond Pendant & Earring Set', description: 'A perfectly matched pendant and stud earring set in 18K gold with brilliant-cut diamonds.', categorySlug: 'sets', basePrice: '58000', originalPrice: '65000', goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '0.700', diamondQuality: 'VS1-F', metalWeight: '4.200', availablePurities: ['14K', '18K'], availableColours: ['Yellow', 'White', 'Rose'], images: ['/airo-assets/images/pages/home/product-1'], badge: 'New', isNewArrival: true, isBestSeller: false, isFeatured: false, popularity: 66 },

  // ANKLETS
  { slug: 'gold-diamond-anklet', name: 'Diamond Payal Anklet', description: 'A delicate 18K gold anklet with brilliant-cut diamond stations. Modern, minimal, meaningful.', categorySlug: 'anklets', basePrice: '22000', originalPrice: null, goldPurity: '18K', goldColour: 'Yellow', diamondCarat: '0.200', diamondQuality: 'VS2-G', metalWeight: '3.200', availablePurities: ['14K', '18K'], availableColours: ['Yellow'], images: ['/airo-assets/images/pages/home/product-4'], badge: 'New', isNewArrival: true, isBestSeller: false, isFeatured: false, popularity: 55 },

  // PERSONALIZED
  { slug: 'personalized-name-necklace', name: 'Custom Name Necklace', description: 'Your name, beautifully crafted in 18K gold with optional diamond accents. A gift that is truly one of a kind.', categorySlug: 'personalized', basePrice: '18500', originalPrice: null, goldPurity: '18K', goldColour: 'Yellow', metalWeight: '2.500', availablePurities: ['14K', '18K'], availableColours: ['Yellow', 'White', 'Rose'], images: ['/airo-assets/images/pages/home/product-3'], badge: 'Personalized', isNewArrival: true, isBestSeller: false, isFeatured: false, popularity: 60 },
];

async function seed() {
  console.log('Seeding categories...');
  for (const cat of categoryData) {
    await db.insert(categories).values(cat).onDuplicateKeyUpdate({ set: { name: cat.name } });
  }
  console.log(`Inserted ${categoryData.length} categories`);

  console.log('Seeding products...');
  for (const p of productData) {
    const vals = {
      ...p,
      basePrice: p.basePrice,
      originalPrice: p.originalPrice ?? null,
      diamondCarat: p.diamondCarat ?? null,
      diamondQuality: p.diamondQuality ?? null,
      gemstoneType: p.gemstoneType ?? null,
      gemstoneCarat: p.gemstoneCarat ?? null,
      metalWeight: p.metalWeight ?? null,
      availableSizes: p.availableSizes ?? null,
    };
    await db.insert(products).values(vals).onDuplicateKeyUpdate({ set: { name: p.name } });
  }
  console.log(`Inserted ${productData.length} products`);
  console.log('Seed complete!');
  process.exit(0);
}

seed().catch((e) => { console.error(e); process.exit(1); });
