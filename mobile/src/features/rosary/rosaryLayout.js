const BEAD_SIZE = 14;
const BEAD_GAP = 14;

function beadPositionsAroundRing(count, angleStepDeg, ringWrapperSize, beadRingRadius) {
  return Array.from({ length: count }, (_, i) => {
    const angleDeg = -90 + i * angleStepDeg;
    const angleRad = (angleDeg * Math.PI) / 180;
    return {
      x: ringWrapperSize / 2 + beadRingRadius * Math.cos(angleRad) - BEAD_SIZE / 2,
      y: ringWrapperSize / 2 + beadRingRadius * Math.sin(angleRad) - BEAD_SIZE / 2,
    };
  });
}

/**
 * Viewport-dependent ring geometry for the meditation circle and bead indicators.
 */
export function computeRosaryLayout({ width, height, isCompact, showProgressRow }) {
  const beadRingPadding = 2 * (BEAD_SIZE + BEAD_GAP);
  const headerHeight = 56;
  const bottomNavHeight = 72;
  const progressHeight = 52;
  const mainVerticalPadding = isCompact ? 16 : 32;
  const panelMaxHeight = Math.min(height * (isCompact ? 0.42 : 0.38), isCompact ? 260 : 300);
  const effectiveProgressHeight = showProgressRow ? progressHeight : 0;
  const availableRingHeight =
    height -
    headerHeight -
    bottomNavHeight -
    panelMaxHeight -
    effectiveProgressHeight -
    mainVerticalPadding;
  const cardMaxSize = Math.max(
    120,
    Math.min(Math.min(width * 0.72, 280), availableRingHeight - beadRingPadding)
  );
  const ringWrapperSize = cardMaxSize + beadRingPadding;
  const innerRadius = (cardMaxSize * 0.75) / 2;
  const beadRingRadius = innerRadius + BEAD_GAP + BEAD_SIZE / 2;

  return {
    beadSize: BEAD_SIZE,
    panelMaxHeight,
    availableRingHeight,
    cardMaxSize,
    ringWrapperSize,
    decadeBeadPositions: beadPositionsAroundRing(10, 36, ringWrapperSize, beadRingRadius),
    openingBeadPositions: beadPositionsAroundRing(3, 120, ringWrapperSize, beadRingRadius),
  };
}
