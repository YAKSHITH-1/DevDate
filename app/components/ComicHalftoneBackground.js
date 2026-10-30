import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS } from '../styles/theme';
import {
  DoodleSparkle,
  DoodleCode,
  DoodleStar,
  DoodleArrow,
  DoodleTerminal,
} from './DoodleElements';

// Playful Pop Art x Doodle background: warm cream canvas with scattered sketch watermarks
function ComicHalftoneBackground() {
  return (
    <View style={styles.container} pointerEvents="none">
      {/* Warm cream base layer */}
      <View style={styles.creamCanvas} />

      {/* Scattered doodle watermark accents — faint, non-intrusive, lower on screen */}
      <View style={styles.doodleLayer}>
        {/* Center-left subtle accent */}
        <View style={[styles.watermarkWrap, { top: '65%', left: 20 }]}>
          <DoodleArrow direction="right" size={12} color="rgba(255, 222, 0, 0.10)" />
        </View>

        {/* Lower-right cluster */}
        <View style={[styles.watermarkWrap, { bottom: 160, right: 24 }]}>
          <DoodleStar size={10} color="rgba(168, 85, 247, 0.07)" />
        </View>
        <View style={[styles.watermarkWrap, { bottom: 120, right: 54 }]}>
          <DoodleSparkle size={12} color="rgba(255, 75, 75, 0.07)" />
        </View>

        {/* Lower-left cluster */}
        <View style={[styles.watermarkWrap, { bottom: 130, left: 20 }]}>
          <DoodleCode symbol="</>" color="rgba(56, 189, 248, 0.06)" bgColor="transparent" />
        </View>
        <View style={[styles.watermarkWrap, { bottom: 85, left: 45 }]}>
          <DoodleTerminal prompt=">>>" color="rgba(24, 24, 27, 0.04)" />
        </View>

        {/* Bottom edge accent */}
        <View style={[styles.watermarkWrap, { bottom: 70, right: 28 }]}>
          <DoodleArrow direction="left" size={14} color="rgba(24, 24, 27, 0.04)" />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1,
    backgroundColor: COLORS.creamBg,
  },
  creamCanvas: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.creamBg,
  },
  doodleLayer: {
    ...StyleSheet.absoluteFillObject,
    overflow: 'hidden',
  },
  watermarkWrap: {
    position: 'absolute',
    opacity: 0.85,
  },
  doodleCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(24, 24, 27, 0.04)',
    borderStyle: 'dashed',
  },
});

export default React.memo(ComicHalftoneBackground);

