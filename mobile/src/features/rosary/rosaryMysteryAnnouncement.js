import { speakRosaryPrayer } from '../../services/rosarySpeech';

const ORDINAL_WORDS = ['first', 'second', 'third', 'fourth', 'fifth'];

function mysterySetToAdjective(mysterySet) {
  if (!mysterySet?.name) return '';
  const match = mysterySet.name.match(/The\s+(\w+)\s+Mysteries/i);
  return match ? match[1].toLowerCase() : mysterySet.name.toLowerCase();
}

/** Spoken before the prayer, e.g. "The second joyful mystery, The Visitation." */
export function formatMysteryAnnouncement(mystery, mysterySet, decadeOrder) {
  if (!mystery || !mysterySet || !decadeOrder) return '';
  const ordinal = ORDINAL_WORDS[decadeOrder - 1] || `${decadeOrder}th`;
  const adj = mysterySetToAdjective(mysterySet);
  return `The ${ordinal} ${adj} mystery, ${mystery.name}.`;
}

/**
 * When to announce in auto / spoken prayer:
 * - Our Father: mystery line, then the prayer.
 * - Fatima Prayer: the prayer first, then the next decade's mystery line.
 */
export function getMysteryAnnouncementForStep(step, stepIndex, steps, mysterySet) {
  if (!step || !mysterySet || !steps?.length) return '';

  if (step.prayerName === 'Our Father' && step.mystery && step.decadeOrder) {
    const prev = stepIndex > 0 ? steps[stepIndex - 1] : null;
    if (prev?.prayerName === 'Fatima Prayer') return '';
    if (!prev?.mystery || prev.mystery.id !== step.mystery.id) {
      return formatMysteryAnnouncement(step.mystery, mysterySet, step.decadeOrder);
    }
  }

  if (step.prayerName === 'Fatima Prayer' && step.decadeOrder) {
    const next = steps[stepIndex + 1];
    if (next?.mystery && next.decadeOrder > step.decadeOrder) {
      return formatMysteryAnnouncement(next.mystery, mysterySet, next.decadeOrder);
    }
  }

  return '';
}

function normalizePrayerText(step) {
  return String(step?.text || '')
    .replace(/\s*\n+\s*/g, '. ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function buildRosarySpeechText(step, stepIndex, steps, mysterySet) {
  const prayer = normalizePrayerText(step);
  const announcement = getMysteryAnnouncementForStep(step, stepIndex, steps, mysterySet);
  if (!announcement) return prayer;
  if (!prayer) return announcement;
  if (step?.prayerName === 'Fatima Prayer') return `${prayer} ${announcement}`;
  return `${announcement} ${prayer}`;
}

/** Speak prayer and mystery lines as separate utterances (order varies by step). */
export function speakRosaryStepAloud({ step, stepIndex, steps, mysterySet }, callbacks = {}) {
  const { isActive, onStart, onDone, onStopped, onError } = callbacks;
  const announcement = getMysteryAnnouncementForStep(step, stepIndex, steps, mysterySet);
  const prayer = normalizePrayerText(step);
  const announceAfterPrayer = step?.prayerName === 'Fatima Prayer' && Boolean(announcement);

  const speechCallbacks = (then) => ({
    onStart,
    onDone: () => {
      if (isActive?.()) then();
    },
    onStopped: () => {
      if (isActive?.()) onStopped?.();
    },
    onError: () => {
      if (isActive?.()) onError?.();
    },
  });

  const finishStep = () => {
    if (isActive?.()) onDone?.();
  };

  const speakAnnouncement = (then = finishStep) => {
    if (!isActive?.()) return;
    if (!announcement) {
      then();
      return;
    }
    speakRosaryPrayer(announcement, speechCallbacks(then));
  };

  const speakPrayer = (then = finishStep) => {
    if (!isActive?.()) return;
    if (!prayer) {
      then();
      return;
    }
    speakRosaryPrayer(prayer, speechCallbacks(then));
  };

  if (announceAfterPrayer) {
    speakPrayer(() => speakAnnouncement(finishStep));
    return;
  }

  if (announcement) {
    speakAnnouncement(() => speakPrayer(finishStep));
    return;
  }

  speakPrayer(finishStep);
}
