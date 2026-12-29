const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const prisma = new PrismaClient();
const SEED_DIR = path.resolve(__dirname, 'seed-data');

function loadSeed(filename) {
  const fullPath = path.join(SEED_DIR, filename);
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

async function seedUsers() {
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@chilika.gov.in').trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMe123!';
  const adminName = process.env.SEED_ADMIN_NAME || 'Dr. A. K. Rout (Chief Warden)';

  const verifierEmail = (process.env.SEED_VERIFIER_EMAIL || 'verifier@chilika.gov.in').trim().toLowerCase();
  const verifierPassword = process.env.SEED_VERIFIER_PASSWORD || 'Verifier123!';
  const verifierName = process.env.SEED_VERIFIER_NAME || 'S. Das (Field Verifier)';

  const adminHash = await bcrypt.hash(adminPassword, 10);
  const verifierHash = await bcrypt.hash(verifierPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { name: adminName, role: 'admin', isActive: true },
    create: {
      name: adminName,
      email: adminEmail,
      passwordHash: adminHash,
      role: 'admin',
      isActive: true,
    },
  });

  const verifier = await prisma.user.upsert({
    where: { email: verifierEmail },
    update: { name: verifierName, role: 'verifier', isActive: true },
    create: {
      name: verifierName,
      email: verifierEmail,
      passwordHash: verifierHash,
      role: 'verifier',
      isActive: true,
    },
  });

  console.log(`[seed] Users ready: ${admin.email} (admin), ${verifier.email} (verifier)`);
  return { admin, verifier };
}

async function seedCategories() {
  const categories = loadSeed('categories.json');
  const existing = await prisma.reportCategory.findMany({ orderBy: { id: 'asc' } });
  const byNameEn = new Map(existing.map((c) => [c.nameEn, c]));
  const byOldId = new Map();

  // If the 7 canonical categories already exist, fill missing Odia/icon/description safely without creating duplicates
  if (existing.length >= 7) {
    for (const cat of categories) {
      const match =
        existing.find((e) => e.nameEn.toLowerCase() === cat.nameEn.toLowerCase()) ||
        existing.find((e) => e.nameEn.toLowerCase().startsWith(cat.nameEn.split(' ')[0].toLowerCase()));
      if (match) {
        const updated = await prisma.reportCategory.update({
          where: { id: match.id },
          data: {
            nameOr: match.nameOr || cat.nameOr || '',
            icon: match.icon || cat.icon || '',
            description: match.description || cat.description || '',
          },
        });
        byNameEn.set(updated.nameEn, updated);
        if (cat.id !== undefined) byOldId.set(cat.id, updated);
      }
    }
    console.log(`[seed] Categories preserved: ${existing.length} existing (enriched Odia/icons where empty)`);
    return { byNameEn, byOldId };
  }

  for (const cat of categories) {
    const row = await prisma.reportCategory.upsert({
      where: { nameEn: cat.nameEn },
      update: {
        nameOr: cat.nameOr || '',
        icon: cat.icon || '',
        description: cat.description || '',
      },
      create: {
        nameEn: cat.nameEn,
        nameOr: cat.nameOr || '',
        icon: cat.icon || '',
        description: cat.description || '',
      },
    });
    byNameEn.set(row.nameEn, row);
    if (cat.id !== undefined) byOldId.set(cat.id, row);
  }

  console.log(`[seed] Categories ready: ${categories.length}`);
  return { byNameEn, byOldId };
}

async function seedLocations() {
  const locations = loadSeed('locations.json');
  const byKey = new Map();

  for (const loc of locations) {
    const row = await prisma.location.upsert({
      where: { key: loc.key },
      update: {
        nameEn: loc.nameEn,
        nameOr: loc.nameOr || '',
        type: loc.type,
        descriptionEn: loc.descriptionEn,
        descriptionOr: loc.descriptionOr || '',
        latitude: loc.latitude,
        longitude: loc.longitude,
        bestSeason: loc.bestSeason || null,
        imageUrl: loc.imageUrl || null,
        imageCredit: loc.imageCredit || null,
        isActive: true,
      },
      create: {
        key: loc.key,
        nameEn: loc.nameEn,
        nameOr: loc.nameOr || '',
        type: loc.type,
        descriptionEn: loc.descriptionEn,
        descriptionOr: loc.descriptionOr || '',
        latitude: loc.latitude,
        longitude: loc.longitude,
        bestSeason: loc.bestSeason || null,
        imageUrl: loc.imageUrl || null,
        imageCredit: loc.imageCredit || null,
        isActive: true,
      },
    });
    byKey.set(loc.key, row);
  }

  console.log(`[seed] Locations ready: ${locations.length}`);
  return byKey;
}

async function seedSpecies(locationByKey) {
  const speciesList = loadSeed('species.json');
  const speciesLinks = loadSeed('species-locations.json');
  const byKey = new Map();

  for (const sp of speciesList) {
    const row = await prisma.species.upsert({
      where: { key: sp.key },
      update: {
        category: sp.category,
        nameEn: sp.nameEn,
        nameOr: sp.nameOr || '',
        scientificName: sp.scientificName || null,
        descriptionEn: sp.descriptionEn,
        descriptionOr: sp.descriptionOr || '',
        season: sp.season || null,
        conservationStatus: sp.conservationStatus || null,
        imageUrl: sp.imageUrl || null,
        imagePosition: sp.imagePosition || null,
        imageCredit: sp.imageCredit || null,
        isActive: true,
      },
      create: {
        key: sp.key,
        category: sp.category,
        nameEn: sp.nameEn,
        nameOr: sp.nameOr || '',
        scientificName: sp.scientificName || null,
        descriptionEn: sp.descriptionEn,
        descriptionOr: sp.descriptionOr || '',
        season: sp.season || null,
        conservationStatus: sp.conservationStatus || null,
        imageUrl: sp.imageUrl || null,
        imagePosition: sp.imagePosition || null,
        imageCredit: sp.imageCredit || null,
        isActive: true,
      },
    });
    byKey.set(sp.key, row);
  }

  const linkData = speciesLinks
    .map((link) => {
      const sp = byKey.get(link.speciesKey);
      const loc = locationByKey.get(link.locationKey);
      if (!sp || !loc) return null;
      return { speciesId: sp.id, locationId: loc.id };
    })
    .filter(Boolean);

  if (linkData.length > 0) {
    await prisma.speciesLocation.createMany({
      data: linkData,
      skipDuplicates: true,
    });
  }

  console.log(`[seed] Species ready: ${speciesList.length}, links: ${linkData.length}`);
}

async function seedListings(locationByKey) {
  const listings = loadSeed('listings.json');
  let created = 0;

  for (const item of listings) {
    const existing = await prisma.listing.findFirst({
      where: { name: item.name, type: item.type },
    });
    const loc = item.locationKey ? locationByKey.get(item.locationKey) : null;
    if (existing) {
      await prisma.listing.update({
        where: { id: existing.id },
        data: {
          description: item.description,
          locationId: loc?.id || null,
          address: item.address || null,
          phone: item.phone || null,
          priceInfo: item.priceInfo || null,
          latitude: item.latitude ?? null,
          longitude: item.longitude ?? null,
          imageUrl: item.imageUrl || null,
          imageCredit: item.imageCredit || null,
          isVerified: Boolean(item.isVerified),
          isActive: true,
        },
      });
    } else {
      await prisma.listing.create({
        data: {
          type: item.type,
          name: item.name,
          description: item.description,
          locationId: loc?.id || null,
          address: item.address || null,
          phone: item.phone || null,
          priceInfo: item.priceInfo || null,
          latitude: item.latitude ?? null,
          longitude: item.longitude ?? null,
          imageUrl: item.imageUrl || null,
          imageCredit: item.imageCredit || null,
          isVerified: Boolean(item.isVerified),
          isActive: true,
        },
      });
      created += 1;
    }
  }

  console.log(`[seed] Listings ready: ${listings.length} (${created} newly created)`);
}

async function seedGuidelines() {
  const existingCount = await prisma.guideline.count();
  if (existingCount >= 6) {
    console.log(`[seed] Guidelines preserved: ${existingCount} existing`);
    return;
  }
  const guidelines = loadSeed('guidelines.json');
  for (const g of guidelines) {
    await prisma.guideline.upsert({
      where: { titleEn: g.titleEn },
      update: {
        titleOr: g.titleOr || '',
        contentEn: g.contentEn,
        contentOr: g.contentOr || '',
        icon: g.icon || 'ShieldCheck',
        sortOrder: g.sortOrder ?? 0,
      },
      create: {
        titleEn: g.titleEn,
        titleOr: g.titleOr || '',
        contentEn: g.contentEn,
        contentOr: g.contentOr || '',
        icon: g.icon || 'ShieldCheck',
        sortOrder: g.sortOrder ?? 0,
      },
    });
  }
  console.log(`[seed] Guidelines ready: ${guidelines.length}`);
}

async function seedGallery() {
  const photos = loadSeed('gallery.json');
  for (const p of photos) {
    await prisma.galleryPhoto.upsert({
      where: { key: p.key },
      update: {
        category: p.category,
        titleEn: p.titleEn,
        titleOr: p.titleOr || '',
        locationEn: p.locationEn,
        locationOr: p.locationOr || '',
        descriptionEn: p.descriptionEn || '',
        descriptionOr: p.descriptionOr || '',
        imageUrl: p.imageUrl,
        imageCredit: p.imageCredit || null,
        tags: Array.isArray(p.tags) ? p.tags : [],
        featured: Boolean(p.featured),
        bestTimeToVisit: p.bestTimeToVisit || null,
        isActive: true,
      },
      create: {
        key: p.key,
        category: p.category,
        titleEn: p.titleEn,
        titleOr: p.titleOr || '',
        locationEn: p.locationEn,
        locationOr: p.locationOr || '',
        descriptionEn: p.descriptionEn || '',
        descriptionOr: p.descriptionOr || '',
        imageUrl: p.imageUrl,
        imageCredit: p.imageCredit || null,
        tags: Array.isArray(p.tags) ? p.tags : [],
        featured: Boolean(p.featured),
        bestTimeToVisit: p.bestTimeToVisit || null,
        isActive: true,
      },
    });
  }
  console.log(`[seed] Gallery photos ready: ${photos.length}`);
}

async function seedWater(locationByKey, adminId) {
  const stations = loadSeed('stations.json');
  const readings = loadSeed('readings.json');
  const stationByKey = new Map();

  for (const st of stations) {
    const loc = st.locationKey ? locationByKey.get(st.locationKey) : null;
    const row = await prisma.waterStation.upsert({
      where: { key: st.key },
      update: {
        stationCode: st.stationCode || null,
        name: st.name,
        sector: st.sector || null,
        monitoringAgency: st.monitoringAgency || null,
        sensorType: st.sensorType || null,
        healthScore: st.healthScore ?? null,
        healthGrade: st.healthGrade || null,
        locationId: loc?.id || null,
        latitude: st.latitude,
        longitude: st.longitude,
        isActive: st.isActive ?? true,
      },
      create: {
        key: st.key,
        stationCode: st.stationCode || null,
        name: st.name,
        sector: st.sector || null,
        monitoringAgency: st.monitoringAgency || null,
        sensorType: st.sensorType || null,
        healthScore: st.healthScore ?? null,
        healthGrade: st.healthGrade || null,
        locationId: loc?.id || null,
        latitude: st.latitude,
        longitude: st.longitude,
        isActive: st.isActive ?? true,
      },
    });
    stationByKey.set(st.key, row);
  }

  let insertedReadings = 0;
  for (const r of readings) {
    const st = stationByKey.get(r.stationKey);
    if (!st) continue;
    const recordedAt = new Date(r.recordedAt);
    const exists = await prisma.waterReading.findFirst({
      where: { stationId: st.id, recordedAt },
    });
    if (exists) continue;

    await prisma.waterReading.create({
      data: {
        stationId: st.id,
        ph: r.ph ?? null,
        temperatureC: r.temperatureC ?? null,
        salinityPpt: r.salinityPpt ?? null,
        turbidityNtu: r.turbidityNtu ?? null,
        dissolvedOxygenMgl: r.dissolvedOxygenMgl ?? null,
        secchiDepthCm: r.secchiDepthCm ?? null,
        bodMgl: r.bodMgl ?? null,
        nitrateUmol: r.nitrateUmol ?? null,
        phosphateUmol: r.phosphateUmol ?? null,
        chlorophyllUgL: r.chlorophyllUgL ?? null,
        source: 'manual',
        sourceLabel: r.sourceLabel || 'CDA Field',
        enteredById: adminId || null,
        recordedAt,
      },
    });
    insertedReadings += 1;
  }

  console.log(`[seed] Water stations ready: ${stations.length}, new readings inserted: ${insertedReadings}`);
}

async function seedReports(categoriesByName, admin, verifier) {
  const reports = loadSeed('reports.json');
  let inserted = 0;

  for (const r of reports) {
    const existing = await prisma.report.findUnique({
      where: { referenceCode: r.referenceCode },
    });
    if (existing) continue;

    const category =
      categoriesByName.get(r.category?.nameEn) ||
      Array.from(categoriesByName.values())[0];

    const handler = r.handledBy
      ? r.handledBy.id === 1
        ? admin
        : verifier
      : null;

    await prisma.report.create({
      data: {
        referenceCode: r.referenceCode,
        categoryId: category.id,
        description: `[DEMO DATA] ${r.description}`,
        latitude: r.latitude,
        longitude: r.longitude,
        locationName: r.locationName || null,
        reporterName: r.reporterName || null,
        reporterContact: r.reporterContact || null,
        status: r.status || 'pending',
        severity: r.severity || null,
        adminNote: r.adminNote || null,
        handledById: handler ? handler.id : null,
        createdAt: r.createdAt ? new Date(r.createdAt) : new Date(),
        photos: {
          create: (r.photos || []).map((url) => ({ url, publicId: null })),
        },
        statusLog: {
          create: (r.statusLog || []).map((log) => ({
            oldStatus: log.oldStatus || null,
            newStatus: log.newStatus,
            changedById: handler ? handler.id : admin.id,
            note: log.note || null,
            changedAt: log.changedAt ? new Date(log.changedAt) : new Date(),
          })),
        },
      },
    });
    inserted += 1;
  }

  console.log(`[seed] Reports ready (${inserted} newly created)`);
}

async function main() {
  console.log('[seed] Starting idempotent Chilika EcoWatch seed...');
  const { admin, verifier } = await seedUsers();
  const { byNameEn } = await seedCategories();
  const locationByKey = await seedLocations();
  await seedSpecies(locationByKey);
  await seedListings(locationByKey);
  await seedGuidelines();
  await seedGallery();
  await seedWater(locationByKey, admin.id);
  await seedReports(byNameEn, admin, verifier);
  console.log('[seed] Completed successfully!');
}

main()
  .catch((err) => {
    console.error('[seed] Failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
