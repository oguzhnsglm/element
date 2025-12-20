import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import THEME from '../theme';

interface SidebarNavProps {
  active: string;
  onSelect: (id: string) => void;
}

const NAV_ITEMS = [
  { id: 'home', label: 'Ana Sayfa', icon: '🏠' },
  { id: 'chemistry', label: 'Kimya', icon: '🧪' },
  { id: 'physics', label: 'Fizik', icon: '⚡' },
  { id: 'math', label: 'Matematik', icon: '📐' },
  { id: 'progress', label: 'İlerleme', icon: '📊' },
  { id: 'settings', label: 'Ayarlar', icon: '⚙️' }
];

const SidebarNav: React.FC<SidebarNavProps> = ({ active, onSelect }) => (
  <View style={styles.container}>
    {NAV_ITEMS.map(item => {
      const selected = active === item.id;
      return (
        <Pressable
          key={item.id}
          style={[styles.item, selected && styles.itemActive]}
          onPress={() => onSelect(item.id)}
        >
          <Text style={styles.icon}>{item.icon}</Text>
          <Text style={[styles.label, selected && styles.labelActive]}>{item.label}</Text>
        </Pressable>
      );
    })}
  </View>
);

export default SidebarNav;

const styles = StyleSheet.create({
  container: {
    width: 96,
    paddingVertical: 16,
    gap: 8
  },
  item: {
    flexDirection: 'column',
    alignItems: 'center',
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.02)'
  },
  itemActive: {
    backgroundColor: 'rgba(125, 211, 252, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(125, 211, 252, 0.7)'
  },
  icon: {
    fontSize: 20,
    marginBottom: 4
  },
  label: {
    color: THEME.colors.textLight,
    fontSize: 12,
    fontWeight: '600'
  },
  labelActive: {
    color: '#a5e8ff'
  }
});
