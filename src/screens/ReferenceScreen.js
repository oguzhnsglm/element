import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Animated } from 'react-native';
import THEME from '../theme';
import ELEMENTS from '../data/elements';
import COMPOUNDS from '../data/compounds';
import { formatFormula } from '../lib/chem';
import AnimatedButton from '../components/AnimatedButton';

const ReferenceScreen = ({ onGoHome }) => {
  const [query, setQuery] = useState('');
  const [selection, setSelection] = useState(null);
  const detailAnim = useRef(new Animated.Value(0)).current;

  const normalizedQuery = query.trim().toLocaleLowerCase('tr-TR');

  const { filteredElements, filteredCompounds } = useMemo(() => {
    if (!normalizedQuery) {
      return { filteredElements: ELEMENTS, filteredCompounds: COMPOUNDS };
    }
    return {
      filteredElements: ELEMENTS.filter(el =>
        el.symbol.toLowerCase().includes(normalizedQuery) ||
        el.nameTR.toLocaleLowerCase('tr-TR').includes(normalizedQuery)
      ),
      filteredCompounds: COMPOUNDS.filter(cp =>
        cp.formula.toLowerCase().includes(normalizedQuery) ||
        cp.nameTR.toLocaleLowerCase('tr-TR').includes(normalizedQuery)
      )
    };
  }, [normalizedQuery]);

  useEffect(() => {
    Animated.timing(detailAnim, {
      toValue: selection ? 1 : 0,
      duration: 250,
      useNativeDriver: true
    }).start();
  }, [selection, detailAnim]);

  const renderDetail = () => {
    if (!selection) return null;
    const isElement = selection.type === 'element';
    return (
      <Animated.View
        style={[
          styles.detail,
          {
            opacity: detailAnim,
            transform: [
              {
                translateY: detailAnim.interpolate({ inputRange: [0, 1], outputRange: [10, 0] })
              }
            ]
          }
        ]}
      >
        <Text style={styles.detailTitle}>{selection.data.nameTR}</Text>
        {isElement ? (
          <>
            <Text style={styles.detailRow}>Simge: <Text style={styles.detailValue}>{selection.data.symbol}</Text></Text>
            <Text style={styles.detailRow}>Atom numarası: <Text style={styles.detailValue}>{selection.data.atomicNumber}</Text></Text>
          </>
        ) : (
          <>
            <Text style={styles.detailRow}>Formül: <Text style={styles.detailValue}>{formatFormula(selection.data.formula)}</Text></Text>
            <Text style={styles.detailRow}>Tür: <Text style={styles.detailValue}>Yaygın bileşik</Text></Text>
          </>
        )}
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Kaynakça</Text>
      <Text style={styles.subtitle}>Elementler ve sık rastlanan bileşikler için mini sözlük.</Text>
      <TextInput
        style={styles.input}
        placeholder="Sembol, isim veya formül ara"
        placeholderTextColor={THEME.colors.muted}
        value={query}
        onChangeText={setQuery}
      />
      {renderDetail()}
      <ScrollView showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>Elementler</Text>
        <View style={styles.grid}>
          {filteredElements.map(el => (
            <TouchableOpacity
              key={el.symbol}
              style={styles.item}
              onPress={() => setSelection({ type: 'element', data: el })}
            >
              <Text style={styles.itemSymbol}>{el.symbol}</Text>
              <Text style={styles.itemName}>{el.nameTR}</Text>
              <Text style={styles.itemMeta}>Z = {el.atomicNumber}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Text style={styles.sectionTitle}>Bileşikler</Text>
        <View style={styles.grid}>
          {filteredCompounds.map(cp => (
            <TouchableOpacity
              key={cp.formula}
              style={[styles.item, styles.compoundItem]}
              onPress={() => setSelection({ type: 'compound', data: cp })}
            >
              <Text style={styles.itemSymbol}>{formatFormula(cp.formula)}</Text>
              <Text style={styles.itemName}>{cp.nameTR}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <AnimatedButton label="Ana ekrana dön" variant="outline" onPress={onGoHome} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'transparent',
    padding: THEME.spacing(3)
  },
  title: {
    fontSize: THEME.fontSizes.title,
    fontWeight: '800',
    color: THEME.colors.text
  },
  subtitle: {
    color: THEME.colors.muted,
    marginBottom: THEME.spacing(2)
  },
  input: {
    borderWidth: 2,
    borderColor: THEME.colors.cardAlt,
    borderRadius: THEME.radius,
    padding: THEME.spacing(1.5),
    marginBottom: THEME.spacing(2),
    backgroundColor: THEME.colors.card
  },
  sectionTitle: {
    fontSize: THEME.fontSizes.subtitle,
    fontWeight: '700',
    color: THEME.colors.text,
    marginBottom: THEME.spacing(1)
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: THEME.spacing(3)
  },
  item: {
    width: '48%',
    backgroundColor: THEME.colors.card,
    padding: THEME.spacing(2),
    borderRadius: THEME.radius,
    borderWidth: 1,
    borderColor: THEME.colors.border,
    marginBottom: THEME.spacing(1.5),
    shadowColor: THEME.shadow.color,
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2
  },
  compoundItem: {
    backgroundColor: THEME.colors.cardAlt
  },
  itemSymbol: {
    fontSize: THEME.fontSizes.title,
    fontWeight: '700',
    color: THEME.colors.primary
  },
  itemName: {
    fontSize: THEME.fontSizes.body,
    color: THEME.colors.text
  },
  itemMeta: {
    fontSize: THEME.fontSizes.micro,
    color: THEME.colors.muted,
    marginTop: THEME.spacing(0.5)
  },
  detail: {
    backgroundColor: THEME.colors.card,
    borderRadius: THEME.radius,
    padding: THEME.spacing(2.5),
    borderWidth: 1,
    borderColor: THEME.colors.border,
    marginBottom: THEME.spacing(2)
  },
  detailTitle: {
    fontSize: THEME.fontSizes.subtitle,
    fontWeight: '700',
    marginBottom: THEME.spacing(1)
  },
  detailRow: {
    color: THEME.colors.muted,
    marginBottom: THEME.spacing(0.5)
  },
  detailValue: {
    color: THEME.colors.text,
    fontWeight: '700'
  }
});

export default ReferenceScreen;
