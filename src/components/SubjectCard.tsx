import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import THEME from '../theme';

interface SubjectCardProps {
  title: string;
  description: string;
  onPress: () => void;
}

const SubjectCard: React.FC<SubjectCardProps> = ({ title, description, onPress }) => (
  <Pressable style={styles.card} onPress={onPress}>
    <View style={styles.textBlock}>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
    <Text style={styles.cta}>Enter</Text>
  </Pressable>
);

export default SubjectCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: THEME.colors.card,
    padding: 18,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  textBlock: {
    flex: 1,
    marginRight: 12
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    color: THEME.colors.text,
    marginBottom: 6
  },
  description: {
    color: THEME.colors.muted,
    fontSize: 14
  },
  cta: {
    color: THEME.colors.primary,
    fontWeight: '700'
  }
});
