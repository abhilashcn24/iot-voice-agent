/**
 * Validates incoming POST /trigger-emergency payload
 * Requires: victim_phone, gps.lat, gps.lng, accident_details
 * 
 * @param {Object} body - The request body
 * @returns {Array<string>} Array of error messages, empty if valid
 */
function validateTriggerPayload(body) {
  const errors = [];

  if (!body) {
    errors.push('Request body is missing');
    return errors;
  }

  if (!body.victim_phone) {
    errors.push('victim_phone is required');
  }

  if (!body.gps || typeof body.gps.lat !== 'number' || typeof body.gps.lng !== 'number') {
    errors.push('gps object with numeric lat and lng is required');
  }

  if (!body.accident_details || typeof body.accident_details !== 'string') {
    errors.push('accident_details string is required');
  }

  return errors;
}

module.exports = { validateTriggerPayload };
