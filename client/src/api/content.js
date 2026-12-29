import { apiClient, isMockMode, mockDelay } from './client';
import initialLocations from '../mocks/locations.json';
import initialSpecies from '../mocks/species.json';
import initialListings from '../mocks/listings.json';
import initialGuidelines from '../mocks/guidelines.json';
import initialGallery from '../mocks/gallery.json';

// Persistent mock stores
const LOCATIONS_KEY = 'ecowatch_mock_locations';
const SPECIES_KEY = 'ecowatch_mock_species_v2';
const LISTINGS_KEY = 'ecowatch_mock_listings';
const GUIDELINES_KEY = 'ecowatch_mock_guidelines';
const GALLERY_KEY = 'ecowatch_mock_gallery_v4';

const getStore = (key, initial) => {
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(initial));
    return initial;
  }
  try {
    return JSON.parse(data);
  } catch {
    return initial;
  }
};

const setStore = (key, data) => localStorage.setItem(key, JSON.stringify(data));

// LOCATIONS
export const getLocations = async () => {
  if (isMockMode) {
    await mockDelay(200);
    return getStore(LOCATIONS_KEY, initialLocations);
  }
  const res = await apiClient.get('/locations');
  return res.data || res;
};

export const getLocationById = async (id) => {
  if (isMockMode) {
    await mockDelay(200);
    const locations = getStore(LOCATIONS_KEY, initialLocations);
    const loc = locations.find((l) => String(l.id) === String(id) || l.key === id);
    if (!loc) throw { status: 404, message: 'Location not found' };
    return loc;
  }
  const res = await apiClient.get(`/locations/${id}`);
  return res.data || res;
};

export const createLocation = async (data) => {
  if (isMockMode) {
    await mockDelay(300);
    const locations = getStore(LOCATIONS_KEY, initialLocations);
    const newLoc = { ...data, id: Date.now() };
    locations.push(newLoc);
    setStore(LOCATIONS_KEY, locations);
    return newLoc;
  }
  return apiClient.post('/locations', data);
};

export const updateLocation = async (id, data) => {
  if (isMockMode) {
    await mockDelay(300);
    const locations = getStore(LOCATIONS_KEY, initialLocations);
    const idx = locations.findIndex((l) => String(l.id) === String(id));
    if (idx !== -1) {
      locations[idx] = { ...locations[idx], ...data };
      setStore(LOCATIONS_KEY, locations);
      return locations[idx];
    }
    throw { status: 404, message: 'Location not found' };
  }
  return apiClient.patch(`/locations/${id}`, data);
};

export const deleteLocation = async (id) => {
  if (isMockMode) {
    await mockDelay(250);
    const locations = getStore(LOCATIONS_KEY, initialLocations).filter((l) => String(l.id) !== String(id));
    setStore(LOCATIONS_KEY, locations);
    return { success: true };
  }
  return apiClient.delete(`/locations/${id}`);
};

// SPECIES
export const getSpecies = async (params = {}) => {
  if (isMockMode) {
    await mockDelay(250);
    let list = getStore(SPECIES_KEY, initialSpecies);
    if (params.category && params.category !== 'all') {
      list = list.filter((s) => s.category === params.category);
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter((s) => s.nameEn.toLowerCase().includes(q) || s.scientificName.toLowerCase().includes(q));
    }
    return list;
  }
  const res = await apiClient.get('/species', { params });
  return res.data || res;
};

export const getSpeciesById = async (id) => {
  if (isMockMode) {
    await mockDelay(200);
    const list = getStore(SPECIES_KEY, initialSpecies);
    const sp = list.find((s) => String(s.id) === String(id) || s.key === id);
    if (!sp) throw { status: 404, message: 'Species not found' };
    return sp;
  }
  const res = await apiClient.get(`/species/${id}`);
  return res.data || res;
};

export const createSpecies = async (data) => {
  if (isMockMode) {
    await mockDelay(300);
    const list = getStore(SPECIES_KEY, initialSpecies);
    const newSpecies = { ...data, id: Date.now() };
    list.push(newSpecies);
    setStore(SPECIES_KEY, list);
    return newSpecies;
  }
  return apiClient.post('/species', data);
};

export const updateSpecies = async (id, data) => {
  if (isMockMode) {
    await mockDelay(300);
    const list = getStore(SPECIES_KEY, initialSpecies);
    const idx = list.findIndex((s) => String(s.id) === String(id));
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...data };
      setStore(SPECIES_KEY, list);
      return list[idx];
    }
    throw { status: 404, message: 'Species not found' };
  }
  return apiClient.patch(`/species/${id}`, data);
};

export const deleteSpecies = async (id) => {
  if (isMockMode) {
    await mockDelay(250);
    const list = getStore(SPECIES_KEY, initialSpecies).filter((s) => String(s.id) !== String(id));
    setStore(SPECIES_KEY, list);
    return { success: true };
  }
  return apiClient.delete(`/species/${id}`);
};

// LISTINGS
export const getListings = async (params = {}) => {
  if (isMockMode) {
    await mockDelay(250);
    let list = getStore(LISTINGS_KEY, initialListings);
    if (params.type && params.type !== 'all') {
      list = list.filter((l) => l.type === params.type);
    }
    if (params.locationId && params.locationId !== 'all') {
      list = list.filter((l) => String(l.locationId) === String(params.locationId));
    }
    return list;
  }
  const res = await apiClient.get('/listings', { params });
  return res.data || res;
};

export const createListing = async (data) => {
  if (isMockMode) {
    await mockDelay(300);
    const list = getStore(LISTINGS_KEY, initialListings);
    const newListing = { ...data, id: Date.now() };
    list.push(newListing);
    setStore(LISTINGS_KEY, list);
    return newListing;
  }
  return apiClient.post('/listings', data);
};

export const updateListing = async (id, data) => {
  if (isMockMode) {
    await mockDelay(300);
    const list = getStore(LISTINGS_KEY, initialListings);
    const idx = list.findIndex((l) => String(l.id) === String(id));
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...data };
      setStore(LISTINGS_KEY, list);
      return list[idx];
    }
    throw { status: 404, message: 'Listing not found' };
  }
  return apiClient.patch(`/listings/${id}`, data);
};

export const deleteListing = async (id) => {
  if (isMockMode) {
    await mockDelay(250);
    const list = getStore(LISTINGS_KEY, initialListings).filter((l) => String(l.id) !== String(id));
    setStore(LISTINGS_KEY, list);
    return { success: true };
  }
  return apiClient.delete(`/listings/${id}`);
};

// GUIDELINES
export const getGuidelines = async () => {
  if (isMockMode) {
    await mockDelay(200);
    const list = getStore(GUIDELINES_KEY, initialGuidelines);
    return [...list].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  const res = await apiClient.get('/guidelines');
  return res.data || res;
};

export const createGuideline = async (data) => {
  if (isMockMode) {
    await mockDelay(300);
    const list = getStore(GUIDELINES_KEY, initialGuidelines);
    const newG = { ...data, id: Date.now(), sortOrder: list.length + 1 };
    list.push(newG);
    setStore(GUIDELINES_KEY, list);
    return newG;
  }
  return apiClient.post('/guidelines', data);
};

export const updateGuideline = async (id, data) => {
  if (isMockMode) {
    await mockDelay(300);
    const list = getStore(GUIDELINES_KEY, initialGuidelines);
    const idx = list.findIndex((g) => String(g.id) === String(id));
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...data };
      setStore(GUIDELINES_KEY, list);
      return list[idx];
    }
    throw { status: 404, message: 'Guideline not found' };
  }
  return apiClient.patch(`/guidelines/${id}`, data);
};

export const deleteGuideline = async (id) => {
  if (isMockMode) {
    await mockDelay(250);
    const list = getStore(GUIDELINES_KEY, initialGuidelines).filter((g) => String(g.id) !== String(id));
    setStore(GUIDELINES_KEY, list);
    return { success: true };
  }
  return apiClient.delete(`/guidelines/${id}`);
};

// GALLERY (TEMPLES & LAKES PHOTOS)
export const getGalleryPhotos = async (params = {}) => {
  if (isMockMode) {
    await mockDelay(200);
    let list = getStore(GALLERY_KEY, initialGallery);
    if (params.category && params.category !== 'all') {
      list = list.filter((p) => p.category === params.category);
    }
    if (params.search) {
      const q = params.search.toLowerCase();
      list = list.filter(
        (p) =>
          p.titleEn.toLowerCase().includes(q) ||
          (p.titleOr && p.titleOr.includes(q)) ||
          p.locationEn.toLowerCase().includes(q) ||
          (p.locationOr && p.locationOr.includes(q)) ||
          (p.tags && p.tags.some((t) => t.toLowerCase().includes(q)))
      );
    }
    return list;
  }
  const res = await apiClient.get('/gallery', { params });
  return res.data || res;
};

export const createGalleryPhoto = async (data) => {
  if (isMockMode) {
    await mockDelay(300);
    const list = getStore(GALLERY_KEY, initialGallery);
    const newPhoto = { ...data, id: Date.now() };
    list.unshift(newPhoto);
    setStore(GALLERY_KEY, list);
    return newPhoto;
  }
  return apiClient.post('/gallery', data);
};

export const deleteGalleryPhoto = async (id) => {
  if (isMockMode) {
    await mockDelay(250);
    const list = getStore(GALLERY_KEY, initialGallery).filter((p) => String(p.id) !== String(id));
    setStore(GALLERY_KEY, list);
    return { success: true };
  }
  return apiClient.delete(`/gallery/${id}`);
};
