import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildLocationFilter } from '../scan.mjs';
import { buildWorkplacePolicy } from '../providers/_country.mjs';

test('allow United States + Remote rejects known foreign cities paired with their own country code', () => {
  const accepts = buildLocationFilter({ allow: ['United States', 'Remote'] });
  for (const location of [
    'Pune',
    'Pune, IN',
    'Mumbai, IN',
    'Toronto, CA',
    'München, DE, 80802',
    'Düsseldorf, DE',
  ]) {
    assert.equal(accepts(location, undefined, 'Senior Data Engineer (Remote)'), false, location);
  }
  for (const location of [
    'Indianapolis, IN',
    'Ottawa, IL',
    'Holland, MI',
    'Paris, TX',
    'Ontario, CA',
    'Malta, MT',
    'Pune, IN · Austin, TX',
  ]) {
    assert.equal(accepts(location, undefined, 'Senior Data Engineer (Remote)'), true, location);
  }
});

test('always_allow United States does not beat block on a known foreign city with its own country code', () => {
  const accepts = buildLocationFilter({
    always_allow: ['United States'],
    block: ['India', 'Pune', 'Canada', 'Toronto', 'Germany', 'München'],
  });
  for (const location of [
    'Pune',
    'Pune, IN',
    'Toronto, CA',
    'München, DE, 80802',
  ]) {
    assert.equal(accepts(location, undefined, 'Senior Data Engineer'), false, location);
  }
  for (const location of [
    'Indianapolis, IN',
    'Ottawa, IL',
    'Holland, MI',
    'Paris, TX',
    'Ontario, CA',
    'Malta, MT',
    'Toronto, CA · Austin, TX',
  ]) {
    assert.equal(accepts(location, undefined, 'Senior Data Engineer'), true, location);
  }
});

test('workplace_policy reads a known foreign city + own country code as that country, not a US state', () => {
  const wp = buildWorkplacePolicy({ onsite_locations: ['New York'], remote_countries: ['United States'] });
  for (const location of ['Pune, IN', 'Toronto, CA', 'München, DE, 80802']) {
    assert.equal(wp(location, 'Engineer', { workplaceType: 'Remote' }).eligible, false, location);
  }
  for (const location of ['Ottawa, IL', 'Ontario, CA']) {
    assert.equal(wp(location, 'Engineer', { workplaceType: 'Remote' }).eligible, true, location);
  }
});
