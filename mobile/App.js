import React, { useState } from 'react';
import { StyleSheet, View, Text, SafeAreaView, Platform, StatusBar, ActivityIndicator, TouchableOpacity, TextInput } from 'react-native';
import { WebView } from 'react-native-webview';

// Local host IP of your development computer
const DEFAULT_SERVER_URL = 'http://10.255.134.159:5173';

export default function App() {
  const [serverUrl, setServerUrl] = useState(DEFAULT_SERVER_URL);
  const [editingUrl, setEditingUrl] = useState(DEFAULT_SERVER_URL);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [key, setKey] = useState(1);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#059669" />
      
      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorTitle}>ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้</Text>
          <Text style={styles.errorSub}>กรุณาตรวจสอบว่าคอมพิวเตอร์และมือถือต่อ Wi-Fi เดียวกัน หรือเปลี่ยน URL ด้านล่าง</Text>
          <TextInput
            style={styles.inputUrl}
            value={editingUrl}
            onChangeText={setEditingUrl}
            placeholder="http://10.255.134.159:5173"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <TouchableOpacity 
            style={styles.retryBtn} 
            onPress={() => { 
              setServerUrl(editingUrl.trim());
              setError(false); 
              setLoading(true); 
              setKey(prev => prev + 1); 
            }}
          >
            <Text style={styles.retryText}>ลองเชื่อมต่อใหม่อีกครั้ง (Retry)</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <WebView 
          key={key}
          source={{ uri: serverUrl }} 
          style={styles.webview}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          startInLoadingState={true}
          onLoadEnd={() => setLoading(false)}
          onError={() => { setLoading(false); setError(true); }}
          renderLoading={() => (
            <View style={styles.loader}>
              <ActivityIndicator size="large" color="#059669" />
              <Text style={styles.loadingText}>กำลังเปิด WishPlan...</Text>
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#059669',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  webview: {
    flex: 1,
  },
  loader: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#059669',
    fontSize: 14,
    fontWeight: 'bold',
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e11d48',
  },
  errorSub: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
  },
  inputUrl: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#f1f5f9',
    borderColor: '#cbd5e1',
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0f172a',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 12,
    backgroundColor: '#059669',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
});
