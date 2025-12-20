import React, { useEffect, useMemo, useRef } from 'react';
import { View, Text, StyleSheet, Animated, ScrollView } from 'react-native';
import THEME from '../theme';

export interface PeriodicElement {
  atomicNumber: number;
  symbol: string;
  name: string;
  group: number;
  period: number;
  category: string;
}

interface CellRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface PeriodicTableGridProps {
  elements: PeriodicElement[];
  highlightedAtomicNumbers: number[];
  lockedCells: Set<number>;
  onCellLayout: (atomicNumber: number, rect: CellRect) => void;
}

const categoryStyles: Record<string, { bg: string; border: string }> = {
  alkali: { bg: '#2c1b29', border: '#f472b6' },
  alkaline: { bg: '#1f2b2d', border: '#34d399' },
  transition: { bg: '#1e2233', border: '#60a5fa' },
  metalloid: { bg: '#27212c', border: '#c084fc' },
  nonmetal: { bg: '#1f2a3a', border: '#7dd3fc' },
  halogen: { bg: '#291d2f', border: '#fb7185' },
  noble: { bg: '#1f2335', border: '#22d3ee' },
  default: { bg: '#1b2230', border: '#334155' }
};

const buildGrid = (elements: PeriodicElement[]) => {
  const grid: Record<string, PeriodicElement | null> = {};
  for (let p = 1; p <= 7; p += 1) {
    for (let g = 1; g <= 18; g += 1) {
      grid[`${p}-${g}`] = null;
    }
  }
  elements.forEach(el => {
    grid[`${el.period}-${el.group}`] = el;
  });
  return grid;
};

const PeriodicTableGrid: React.FC<PeriodicTableGridProps> = ({
  elements,
  highlightedAtomicNumbers,
  lockedCells,
  onCellLayout
}) => {
  const grid = useMemo(() => buildGrid(elements), [elements]);
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 800, useNativeDriver: true })
      ])
    ).start();
  }, [pulse]);

  const renderCell = (period: number, group: number) => {
    const el = grid[`${period}-${group}`];
    if (!el) {
      return <View key={`${period}-${group}`} style={styles.emptyCell} />;
    }

    const isHighlighted = highlightedAtomicNumbers.includes(el.atomicNumber);
    const isLocked = lockedCells.has(el.atomicNumber);
    const catStyle = categoryStyles[el.category] || categoryStyles.default;
    const glowScale = isHighlighted ? pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.04] }) : 1;
    const glowOpacity = isHighlighted ? pulse.interpolate({ inputRange: [0, 1], outputRange: [0.2, 0.6] }) : 0;

    return (
      <Animated.View
        key={`${period}-${group}`}
        style={[
          styles.cell,
          { backgroundColor: catStyle.bg, borderColor: catStyle.border, transform: [{ scale: glowScale }] },
          isLocked && styles.cellLocked
        ]}
        onLayout={evt => {
          evt.target.measureInWindow((x: number, y: number, width: number, height: number) => {
            onCellLayout(el.atomicNumber, { x, y, width, height });
          });
        }}
      >
        <Animated.View style={[styles.glow, { opacity: glowOpacity, borderColor: catStyle.border }]} />
        <Text style={styles.atomic}>{el.atomicNumber}</Text>
        <Text style={styles.symbol}>{el.symbol}</Text>
        <Text style={styles.name} numberOfLines={1}>
          {el.name}
        </Text>
        {isHighlighted && !isLocked ? <Text style={styles.dropHint}>Drop</Text> : null}
        {isLocked ? <Text style={styles.lockTag}>✓</Text> : null}
      </Animated.View>
    );
  };

  const rows = [];
  for (let period = 1; period <= 7; period += 1) {
    const cols = [];
    for (let group = 1; group <= 18; group += 1) {
      cols.push(renderCell(period, group));
    }
    rows.push(
      <View key={`row-${period}`} style={styles.row}>
        {cols}
      </View>
    );
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 8 }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 16 }}>
        <View style={styles.table}>{rows}</View>
        <View style={styles.legendRow}>
          {Object.entries({
            Alkali: categoryStyles.alkali,
            Alkaline: categoryStyles.alkaline,
            Transition: categoryStyles.transition,
            Metalloid: categoryStyles.metalloid,
            Nonmetal: categoryStyles.nonmetal,
            Halojen: categoryStyles.halogen,
            Soygaz: categoryStyles.noble
          }).map(([label, style]) => (
            <View key={label} style={[styles.legendItem, { borderColor: style.border, backgroundColor: style.bg }]}>
              <Text style={styles.legendText}>{label}</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </ScrollView>
  );
};

export default PeriodicTableGrid;

const styles = StyleSheet.create({
  table: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    borderRadius: 16,
    padding: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)'
  },
  row: {
    flexDirection: 'row'
  },
  cell: {
    width: 64,
    height: 72,
    borderRadius: 12,
    borderWidth: 1,
    margin: 3,
    padding: 6,
    overflow: 'hidden'
  },
  emptyCell: {
    width: 64,
    height: 72,
    margin: 3
  },
  atomic: {
    position: 'absolute',
    top: 6,
    left: 6,
    color: THEME.colors.muted,
    fontSize: 10,
    fontWeight: '700'
  },
  symbol: {
    color: THEME.colors.text,
    fontSize: 18,
    fontWeight: '900',
    alignSelf: 'center',
    marginTop: 12
  },
  name: {
    color: THEME.colors.muted,
    fontSize: 10,
    textAlign: 'center',
    marginTop: 4
  },
  dropHint: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    color: THEME.colors.primary,
    fontSize: 10,
    fontWeight: '700'
  },
  lockTag: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    color: THEME.colors.success,
    fontWeight: '900'
  },
  glow: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 2,
    borderRadius: 12
  },
  legendRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginTop: 10
  },
  legendItem: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1
  },
  legendText: {
    color: THEME.colors.text,
    fontSize: 12,
    fontWeight: '700'
  },
  cellLocked: {
    opacity: 0.9
  }
});
