const sanitizeInput = (input) => {
  if (typeof input === 'string') {
    return input.trim();
  }
  return input;
};

const validateObjectId = (id) => {
  return /^[0-9a-fA-F]{24}$/.test(id);
};

const paginateResults = (results, page, limit, total) => {
  const totalPages = Math.ceil(total / limit);
  const hasNext = page < totalPages;
  const hasPrev = page > 1;

  return {
    results,
    pagination: {
      currentPage: parseInt(page),
      totalPages,
      totalItems: total,
      hasNext,
      hasPrev
    }
  };
};

module.exports = {
  sanitizeInput,
  validateObjectId,
  paginateResults
};