/**
 * Interactive Daily Rosary — route shell. Logic in src/features/rosary/.
 */
import React, { useMemo } from 'react';
import { View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BottomNav } from '../../src/components/BottomNav';
import { useRosarySession } from '../../src/features/rosary/useRosarySession';
import { computeRosaryLayout } from '../../src/features/rosary/rosaryLayout';
import { RosaryHeader } from '../../src/features/rosary/RosaryHeader';
import { RosaryBeadRing } from '../../src/features/rosary/RosaryBeadRing';
import { RosaryProgressRow } from '../../src/features/rosary/RosaryProgressRow';
import { RosaryPrayerPanel } from '../../src/features/rosary/RosaryPrayerPanel';
import { RosaryMysteryInfoModal } from '../../src/features/rosary/RosaryMysteryInfoModal';
import { RosaryPrayerInfoModal } from '../../src/features/rosary/RosaryPrayerInfoModal';
import { RosaryMeditationModal } from '../../src/features/rosary/RosaryMeditationModal';

export default function RosaryScreen() {
  const { width, height } = useWindowDimensions();
  const session = useRosarySession();
  const isCompact = width < 380 || height < 700;

  const layout = useMemo(
    () =>
      computeRosaryLayout({
        width,
        height,
        isCompact,
        showProgressRow: session.showProgressRow,
      }),
    [width, height, isCompact, session.showProgressRow]
  );

  return (
    <SafeAreaView
      testID="rosary-screen"
      className="min-h-0 flex-1 bg-background-light dark:bg-background-dark"
      edges={['top']}
    >
      <RosaryHeader
        mysterySetName={session.mysterySet.name}
        decadeLabel={session.decadeLabel}
        isSpeaking={session.isSpeaking}
        onStartOver={session.handleStartOver}
        onSpeakPrayer={session.handleSpeakPrayer}
      />

      <View className="min-h-0 flex-1">
        <RosaryBeadRing
          layout={layout}
          isCompact={isCompact}
          mystery={session.mystery}
          step={session.step}
          stepIndex={session.stepIndex}
          showDecadeBeads={session.showDecadeBeads}
          showOpeningBeads={session.showOpeningBeads}
          activeBeadCount={session.activeBeadCount}
          openingActiveCount={session.openingActiveCount}
          centerDiscTappable={session.centerDiscTappable}
          onCenterDiscPress={session.handleCenterDiscPress}
          progressRow={
            session.showProgressRow ? (
              <RosaryProgressRow
                progressHailMary={session.progressHailMary}
                progressDecade={session.progressDecade}
              />
            ) : null
          }
        />
        <RosaryPrayerPanel
          isCompact={isCompact}
          panelMaxHeight={layout.panelMaxHeight}
          step={session.step}
          isOpening={session.isOpening}
          isDecades={session.isDecades}
          isClosing={session.isClosing}
          isFirst={session.isFirst}
          isLast={session.isLast}
          hasMeditationContent={session.hasMeditationContent}
          autoMode={session.autoMode}
          onPrev={session.handlePrev}
          onNext={session.handleNext}
          onNextLongPress={session.handleNextLongPress}
          onViewMeditation={() => session.setMeditationVisible(true)}
        />
      </View>

      <RosaryMysteryInfoModal
        visible={session.mysteryInfoVisible}
        mystery={session.mystery}
        onClose={() => session.setMysteryInfoVisible(false)}
      />
      <RosaryPrayerInfoModal
        visible={session.prayerInfoVisible}
        info={session.signOfCrossInfo}
        onClose={() => session.setPrayerInfoVisible(false)}
      />
      <RosaryMeditationModal
        visible={session.meditationVisible}
        mystery={session.mystery}
        onClose={() => session.setMeditationVisible(false)}
      />

      <BottomNav activeTab="rosary" />
    </SafeAreaView>
  );
}
