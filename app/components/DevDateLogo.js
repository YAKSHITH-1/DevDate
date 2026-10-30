import React, { memo } from 'react';
import { View, StyleSheet, Platform, Image } from 'react-native';
import { SvgXml } from 'react-native-svg';
import { ICON_SVG_XML } from '../assets/iconSvgXml';

/**
 * DevDateLogo
 * Renders the official DevDate icon.svg vector asset cleanly across iOS, Android, and Web.
 *
 * Props:
 * - size: number (default: 38)
 * - borderRadius: number (default: Math.round(size * 0.22))
 * - borderWidth: number (default: 0)
 * - borderColor: string (default: 'transparent')
 * - style: ViewStyle (outer container style)
 */
function DevDateLogo({
  size = 38,
  borderRadius,
  borderWidth = 0,
  borderColor = 'transparent',
  style,
}) {
  const computedRadius =
    borderRadius !== undefined ? borderRadius : Math.round(size * 0.22);

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderRadius: computedRadius,
          borderWidth,
          borderColor,
        },
        style,
      ]}
      accessibilityRole="image"
      accessibilityLabel="DevDate Logo"
    >
      {Platform.OS === 'web' ? (
        <Image
          source={require('../assets/icon.svg')}
          style={{ width: size, height: size }}
          resizeMode="contain"
        />
      ) : (
        <SvgXml xml={ICON_SVG_XML} width={size} height={size} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
});

export default memo(DevDateLogo);

