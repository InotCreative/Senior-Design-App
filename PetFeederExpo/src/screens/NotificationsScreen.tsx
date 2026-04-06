import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function NotificationsScreen({ navigation }: any) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notifications 🔔</Text>
      <Text style={styles.subtitle}>Your feeding alerts</Text>
      <TouchableOpacity 
        style={styles.button} 
        onPress={() => navigation.goBack()}>
        <Text style={styles.buttonText}>Back</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 16, textAlign: 'center' },
  subtitle: { fontSize: 16, color: '#666', marginBottom: 32, textAlign: 'center' },
  button: { backgroundColor: '#5C6BC0', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 25 },
  buttonText: { color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' },
});