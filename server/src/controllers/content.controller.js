const asyncHandler = require('../utils/asyncHandler');
const contentService = require('../services/content.service');

// Locations
const listLocations = asyncHandler(async (req, res) => {
  const data = await contentService.listLocations({ type: req.query.type });
  res.json({ data });
});

const getLocationById = asyncHandler(async (req, res) => {
  const data = await contentService.getLocationById(req.params.id);
  res.json({ data });
});

const createLocation = asyncHandler(async (req, res) => {
  const data = await contentService.createLocation(req.body);
  res.status(201).json({ data });
});

const updateLocation = asyncHandler(async (req, res) => {
  const data = await contentService.updateLocation(Number(req.params.id), req.body);
  res.json({ data });
});

const deleteLocation = asyncHandler(async (req, res) => {
  await contentService.deleteLocation(Number(req.params.id));
  res.status(204).send();
});

// Species
const listSpecies = asyncHandler(async (req, res) => {
  const data = await contentService.listSpecies({
    category: req.query.category,
    season: req.query.season,
    search: req.query.search,
    locationId: req.query.locationId,
  });
  res.json({ data });
});

const getSpeciesById = asyncHandler(async (req, res) => {
  const data = await contentService.getSpeciesById(req.params.id);
  res.json({ data });
});

const createSpecies = asyncHandler(async (req, res) => {
  const data = await contentService.createSpecies(req.body);
  res.status(201).json({ data });
});

const updateSpecies = asyncHandler(async (req, res) => {
  const data = await contentService.updateSpecies(Number(req.params.id), req.body);
  res.json({ data });
});

const deleteSpecies = asyncHandler(async (req, res) => {
  await contentService.deleteSpecies(Number(req.params.id));
  res.status(204).send();
});

// Listings
const listListings = asyncHandler(async (req, res) => {
  const data = await contentService.listListings({
    type: req.query.type,
    locationId: req.query.locationId,
    search: req.query.search,
  });
  res.json({ data });
});

const getListingById = asyncHandler(async (req, res) => {
  const data = await contentService.getListingById(Number(req.params.id));
  res.json({ data });
});

const createListing = asyncHandler(async (req, res) => {
  const data = await contentService.createListing(req.body);
  res.status(201).json({ data });
});

const updateListing = asyncHandler(async (req, res) => {
  const data = await contentService.updateListing(Number(req.params.id), req.body);
  res.json({ data });
});

const deleteListing = asyncHandler(async (req, res) => {
  await contentService.deleteListing(Number(req.params.id));
  res.status(204).send();
});

// Guidelines
const listGuidelines = asyncHandler(async (req, res) => {
  const data = await contentService.listGuidelines();
  res.json({ data });
});

const createGuideline = asyncHandler(async (req, res) => {
  const data = await contentService.createGuideline(req.body);
  res.status(201).json({ data });
});

const updateGuideline = asyncHandler(async (req, res) => {
  const data = await contentService.updateGuideline(Number(req.params.id), req.body);
  res.json({ data });
});

const deleteGuideline = asyncHandler(async (req, res) => {
  await contentService.deleteGuideline(Number(req.params.id));
  res.status(204).send();
});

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
};
