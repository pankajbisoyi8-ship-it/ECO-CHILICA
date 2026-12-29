function formatReferenceCode(id, date = new Date()) {
  const year = date.getUTCFullYear();
  return `CHK-${year}-${String(id).padStart(4, '0')}`;
}

module.exports = { formatReferenceCode };
