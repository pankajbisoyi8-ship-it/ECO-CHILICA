const prisma = require('../config/prisma');
const ApiError = require('../utils/apiError');
const {
  serializeLocation,
  serializeSpecies,
  serializeListing,
  serializeGuideline,
  serializeGalleryPhoto,
} = require('../utils/serializers');

const STATION_LATEST_INCLUDE = {
  stations: {
    where: { isActive: true },
    include: {
      readings: {
        orderBy: { recordedAt: 'desc' },
        take: 1,
      },
    },
  },
};

// ===================== LOCATIONS =====================
async function listLocations({ type } = {}) {
  const where = { isActive: true };
  if (type && type !== 'all') where.type = type;

  const rows = await prisma.location.findMany({
    where,
    include: STATION_LATEST_INCLUDE,
    orderBy: { id: 'asc' },
  });
  return rows.map((loc) => serializeLocation(loc));
}

async function getLocationById(idOrKey) {
  const isNumeric = /^\d+$/.test(String(idOrKey));
  const location = await prisma.location.findFirst({
    where: isNumeric ? { id: Number(idOrKey) } : { key: String(idOrKey) },
    include: {
      ...STATION_LATEST_INCLUDE,
      species: {
        include: {
          species: {
            include: {
              locations: { include: { location: true } },
            },
          },
        },
      },
      listings: {
        where: { isActive: true },
        include: { location: { include: STATION_LATEST_INCLUDE } },
      },
    },
  });

  if (!location) throw new ApiError(404, 'Location not found.');
  return serializeLocation(location, { includeRelations: true });
}

async function createLocation(payload) {
  const loc = await prisma.location.create({
    data: {
      key: payload.key || null,
      nameEn: payload.nameEn,
      nameOr: payload.nameOr || '',
      type: payload.type,
      descriptionEn: payload.descriptionEn,
      descriptionOr: payload.descriptionOr || '',
      latitude: payload.latitude,
      longitude: payload.longitude,
      bestSeason: payload.bestSeason || null,
      imageUrl: payload.imageUrl || null,
      imageCredit: payload.imageCredit || null,
      isActive: payload.isActive ?? true,
    },
    include: STATION_LATEST_INCLUDE,
  });
  return serializeLocation(loc);
}

async function updateLocation(id, payload) {
  const existing = await prisma.location.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Location not found.');

  const loc = await prisma.location.update({
    where: { id },
    data: payload,
    include: STATION_LATEST_INCLUDE,
  });
  return serializeLocation(loc);
}

async function deleteLocation(id) {
  const existing = await prisma.location.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Location not found.');
  await prisma.location.delete({ where: { id } });
}

// ===================== SPECIES =====================
async function listSpecies({ category, season, search, locationId } = {}) {
  const where = { isActive: true };
  if (category && category !== 'all') where.category = category;
  if (season) where.season = { contains: season, mode: 'insensitive' };
  if (search && String(search).trim()) {
    const q = String(search).trim();
    where.OR = [
      { nameEn: { contains: q, mode: 'insensitive' } },
      { nameOr: { contains: q } },
      { scientificName: { contains: q, mode: 'insensitive' } },
    ];
  }
  if (locationId && locationId !== 'all') {
    where.locations = { some: { locationId: Number(locationId) } };
  }

  const rows = await prisma.species.findMany({
    where,
    include: { locations: { include: { location: true } } },
    orderBy: { id: 'asc' },
  });
  return rows.map(serializeSpecies);
}

async function getSpeciesById(idOrKey) {
  const isNumeric = /^\d+$/.test(String(idOrKey));
  const sp = await prisma.species.findFirst({
    where: isNumeric ? { id: Number(idOrKey) } : { key: String(idOrKey) },
    include: { locations: { include: { location: true } } },
  });
  if (!sp) throw new ApiError(404, 'Species not found.');
  return serializeSpecies(sp);
}

async function createSpecies(payload) {
  const { locationIds = [], ...data } = payload;
  const sp = await prisma.species.create({
    data: {
      key: data.key || null,
      category: data.category,
      nameEn: data.nameEn,
      nameOr: data.nameOr || '',
      scientificName: data.scientificName || null,
      descriptionEn: data.descriptionEn,
      descriptionOr: data.descriptionOr || '',
      season: data.season || null,
      conservationStatus: data.conservationStatus || null,
      imageUrl: data.imageUrl || null,
      imagePosition: data.imagePosition || null,
      imageCredit: data.imageCredit || null,
      isActive: data.isActive ?? true,
      locations:
        locationIds.length > 0
          ? { create: locationIds.map((locId) => ({ locationId: Number(locId) })) }
          : undefined,
    },
    include: { locations: { include: { location: true } } },
  });
  return serializeSpecies(sp);
}

async function updateSpecies(id, payload) {
  const existing = await prisma.species.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Species not found.');

  const { locationIds, ...data } = payload;

  const sp = await prisma.$transaction(async (tx) => {
    if (Array.isArray(locationIds)) {
      await tx.speciesLocation.deleteMany({ where: { speciesId: id } });
      if (locationIds.length > 0) {
        await tx.speciesLocation.createMany({
          data: locationIds.map((locId) => ({ speciesId: id, locationId: Number(locId) })),
          skipDuplicates: true,
        });
      }
    }

    return tx.species.update({
      where: { id },
      data,
      include: { locations: { include: { location: true } } },
    });
  }, { maxWait: 10000, timeout: 15000 });

  return serializeSpecies(sp);
}

async function deleteSpecies(id) {
  const existing = await prisma.species.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Species not found.');
  await prisma.species.delete({ where: { id } });
}

// ===================== LISTINGS =====================
async function listListings({ type, locationId, search } = {}) {
  const where = { isActive: true };
  if (type && type !== 'all') where.type = type;
  if (locationId && locationId !== 'all') where.locationId = Number(locationId);
  if (search && String(search).trim()) {
    const q = String(search).trim();
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { description: { contains: q, mode: 'insensitive' } },
      { address: { contains: q, mode: 'insensitive' } },
    ];
  }

  const rows = await prisma.listing.findMany({
    where,
    include: { location: { include: STATION_LATEST_INCLUDE } },
    orderBy: { id: 'asc' },
  });
  return rows.map(serializeListing);
}

async function getListingById(id) {
  const item = await prisma.listing.findUnique({
    where: { id },
    include: { location: { include: STATION_LATEST_INCLUDE } },
  });
  if (!item) throw new ApiError(404, 'Listing not found.');
  return serializeListing(item);
}

async function createListing(payload) {
  const item = await prisma.listing.create({
    data: {
      type: payload.type,
      name: payload.name,
      description: payload.description,
      locationId: payload.locationId || null,
      address: payload.address || null,
      phone: payload.phone || null,
      priceInfo: payload.priceInfo || null,
      latitude: payload.latitude ?? null,
      longitude: payload.longitude ?? null,
      imageUrl: payload.imageUrl || null,
      imageCredit: payload.imageCredit || null,
      isVerified: payload.isVerified ?? false,
      isActive: payload.isActive ?? true,
    },
    include: { location: { include: STATION_LATEST_INCLUDE } },
  });
  return serializeListing(item);
}

async function updateListing(id, payload) {
  const existing = await prisma.listing.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Listing not found.');

  const item = await prisma.listing.update({
    where: { id },
    data: payload,
    include: { location: { include: STATION_LATEST_INCLUDE } },
  });
  return serializeListing(item);
}

async function deleteListing(id) {
  const existing = await prisma.listing.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Listing not found.');
  await prisma.listing.delete({ where: { id } });
}

// ===================== GUIDELINES =====================
async function listGuidelines() {
  const rows = await prisma.guideline.findMany({
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
  });
  return rows.map(serializeGuideline);
}

async function createGuideline(payload) {
  const item = await prisma.guideline.create({
    data: {
      titleEn: payload.titleEn,
      titleOr: payload.titleOr || '',
      contentEn: payload.contentEn,
      contentOr: payload.contentOr || '',
      icon: payload.icon || 'ShieldCheck',
      sortOrder: payload.sortOrder ?? 0,
    },
  });
  return serializeGuideline(item);
}

async function updateGuideline(id, payload) {
  const existing = await prisma.guideline.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Guideline not found.');

  const item = await prisma.guideline.update({
    where: { id },
    data: payload,
  });
  return serializeGuideline(item);
}

async function deleteGuideline(id) {
  const existing = await prisma.guideline.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Guideline not found.');
  await prisma.guideline.delete({ where: { id } });
}

// ===================== GALLERY =====================
async function listGalleryPhotos({ category, search } = {}) {
  const where = { isActive: true };
  if (category && category !== 'all') where.category = category;
  if (search && String(search).trim()) {
    const q = String(search).trim();
    where.OR = [
      { titleEn: { contains: q, mode: 'insensitive' } },
      { titleOr: { contains: q } },
      { locationEn: { contains: q, mode: 'insensitive' } },
      { locationOr: { contains: q } },
      { tags: { has: q } },
    ];
  }

  const rows = await prisma.galleryPhoto.findMany({
    where,
    orderBy: [{ featured: 'desc' }, { createdAt: 'desc' }, { id: 'asc' }],
  });
  return rows.map(serializeGalleryPhoto);
}

async function createGalleryPhoto(payload) {
  const photo = await prisma.galleryPhoto.create({
    data: {
      key: payload.key || null,
      category: payload.category,
      titleEn: payload.titleEn,
      titleOr: payload.titleOr || '',
      locationEn: payload.locationEn,
      locationOr: payload.locationOr || '',
      descriptionEn: payload.descriptionEn || '',
      descriptionOr: payload.descriptionOr || '',
      imageUrl: payload.imageUrl,
      imageCredit: payload.imageCredit || null,
      tags: Array.isArray(payload.tags) ? payload.tags : [],
      featured: Boolean(payload.featured),
      bestTimeToVisit: payload.bestTimeToVisit || null,
      isActive: true,
    },
  });
  return serializeGalleryPhoto(photo);
}

async function deleteGalleryPhoto(id) {
  const existing = await prisma.galleryPhoto.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Gallery photo not found.');
  await prisma.galleryPhoto.delete({ where: { id } });
}

module.exports = {
  listLocations,
  getLocationById,
  createLocation,
  updateLocation,
  deleteLocation,
  listSpecies,
  getSpeciesById,
  createSpecies,
  updateSpecies,
  deleteSpecies,
  listListings,
  getListingById,
  createListing,
  updateListing,
  deleteListing,
  listGuidelines,
  createGuideline,
  updateGuideline,
  deleteGuideline,
  listGalleryPhotos,
  createGalleryPhoto,
  deleteGalleryPhoto,
};
