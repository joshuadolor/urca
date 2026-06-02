/**
 * Center disc imagery for the rosary bead ring.
 * Mary portraits: public domain via Wikimedia Commons (see assets/mary/).
 * Cross: Wikimedia Commons "Christian cross (red).svg" → sign-of-the-cross.png.
 */

const DEFAULT_MEDITATION_IMAGE = require('../../../assets/annunciation.png');
const SIGN_OF_THE_CROSS_IMAGE = require('../../../assets/sign-of-the-cross.png');

const MARY_CENTER_IMAGES = [
  require('../../../assets/mary/velazquez-immaculate.jpg'),
  require('../../../assets/mary/eyck-madonna-church.jpg'),
  require('../../../assets/mary/hayez-madonna.jpg'),
  require('../../../assets/mary/carriera-virgin-prayer.jpg'),
  require('../../../assets/mary/annunciation-scene.jpg'),
  require('../../../assets/mary/madonna-angels.jpg'),
  require('../../../assets/mary/antonello-madonna.jpg'),
  require('../../../assets/annunciation.png'),
];

export function isSignOfTheCrossStep(step) {
  return step?.prayerName === 'Sign of the Cross';
}

export function isHailMaryStep(step) {
  return step?.prayerName === 'Hail Mary';
}

/** Stable pick per rosary step so each Hail Mary keeps the same portrait when revisiting. */
export function pickMaryCenterImage(stepIndex) {
  const n = MARY_CENTER_IMAGES.length;
  if (n === 0) return DEFAULT_MEDITATION_IMAGE;
  const idx = Math.abs((((stepIndex | 0) * 2654435761) >>> 0) % n);
  return MARY_CENTER_IMAGES[idx];
}

/**
 * @returns {{ mode: 'cross' | 'mary' | 'meditation', imageSource: number }}
 */
export function resolveRosaryCenterDisc(step, stepIndex) {
  if (isSignOfTheCrossStep(step)) {
    return { mode: 'cross', imageSource: SIGN_OF_THE_CROSS_IMAGE };
  }
  if (isHailMaryStep(step)) {
    return { mode: 'mary', imageSource: pickMaryCenterImage(stepIndex) };
  }
  return { mode: 'meditation', imageSource: DEFAULT_MEDITATION_IMAGE };
}
