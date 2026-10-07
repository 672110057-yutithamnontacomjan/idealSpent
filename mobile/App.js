import React, { useState, useRef, useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  SafeAreaView, 
  Platform, 
  StatusBar, 
  ActivityIndicator, 
  TouchableOpacity, 
  TextInput,
  Modal,
  NativeModules
} from 'react-native';
import { WebView } from 'react-native-webview';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ดึง IP จาก Metro bundler via scriptURL (วิธีที่ทำงานได้กับ Expo Go SDK 57)
const getAutoDetectedServerUrl = () => {
  try {
    // วิธีที่ 1: scriptURL จาก Metro bundler (ใช้ได้กับ Expo Go)
    const scriptURL = NativeModules.SourceCode?.scriptURL;
    if (scriptURL) {
      const match = scriptURL.match(/^(https?:\/\/[^:\/]+)/);
      if (match) {
        const ip = match[1].replace(/https?:\/\//, '');
        if (ip && ip !== 'localhost' && ip !== '127.0.0.1') {
          return `http://${ip}:5173`;
        }
      }
      // แยก IP จาก Metro port (เช่น http://192.168.1.x:8081/...)
      const ipMatch = scriptURL.match(/http:\/\/([^:]+):/);
      if (ipMatch && ipMatch[1] && ipMatch[1] !== 'localhost') {
        return `http://${ipMatch[1]}:5173`;
      }
    }
  } catch (e) {
    // ignore
  }
  // Fallback: ให้ user กรอกเอง
  return '';
};

const AUTO_URL = getAutoDetectedServerUrl();

export default function App() {
  const [serverUrl, setServerUrl] = useState('');
  const [editingUrl, setEditingUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [key, setKey] = useState(1);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const webViewRef = useRef(null);

  useEffect(() => {
    const loadSavedUrl = async () => {
      try {
        const savedUrl = await AsyncStorage.getItem('@dev_server_url');
        const finalUrl = savedUrl || AUTO_URL;
        if (finalUrl) {
          setServerUrl(finalUrl);
          setEditingUrl(finalUrl);
          setError(false);
        } else {
          setEditingUrl('http://');
          setError(true);
        }
      } catch (e) {
        if (AUTO_URL) {
          setServerUrl(AUTO_URL);
          setEditingUrl(AUTO_URL);
        } else {
          setEditingUrl('http://');
          setError(true);
        }
      }
      setIsReady(true);
    };
    loadSavedUrl();
  }, []);

  const handleApplyUrl = async (newUrl) => {
    let clean = newUrl.trim();
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
      clean = `http://${clean}`;
    }
    // ถ้าไม่มี port ให้เพิ่ม :5173
    if (!/:\d+/.test(clean.replace('http://', '').replace('https://', ''))) {
      clean = `${clean}:5173`;
    }
    setServerUrl(clean);
    setEditingUrl(clean);
    setError(false);
    setLoading(true);
    setShowConfigModal(false);
    setKey(prev => prev + 1);
    
    try {
      await AsyncStorage.setItem('@dev_server_url', clean);
    } catch (e) {
      // ignore
    }
  };

  if (!isReady) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" backgroundColor="#059669" />
        <View style={styles.loader}>
          <ActivityIndicator size="large" color="#059669" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#059669" />

      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>📡</Text>
          <Text style={styles.errorTitle}>ตั้งค่า URL ของ Dev Server</Text>
          <Text style={styles.errorSub}>
            ใส่ IP ของคอมพิวเตอร์ที่รัน{'\n'}
            <Text style={styles.codeText}>npm run dev</Text>{' '}อยู่
          </Text>

          <View style={styles.tipsBox}>
            <Text style={styles.tipsTitle}>💡 วิธีหา IP ของคอมพิวเตอร์:</Text>
            <Text style={styles.tipItem}>• Windows: เปิด CMD พิมพ์ <Text style={styles.codeText}>ipconfig</Text></Text>
            <Text style={styles.tipItem}>• Mac/Linux: พิมพ์ <Text style={styles.codeText}>ifconfig</Text></Text>
            <Text style={styles.tipItem}>• ดูตรงที่ขึ้นว่า <Text style={styles.codeText}>IPv4 Address</Text></Text>
            <Text style={styles.tipItem}>• คอมและมือถือต้องอยู่ Wi-Fi เดียวกัน</Text>
          </View>

          <Text style={styles.labelText}>URL Dev Server (IP:Port 5173)</Text>
          <TextInput
            style={styles.inputUrl}
            value={editingUrl}
            onChangeText={setEditingUrl}
            placeholder="http://192.168.x.x:5173"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
          />

          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={[styles.btn, styles.retryBtn]} 
              onPress={() => handleApplyUrl(editingUrl)}
            >
              <Text style={styles.retryText}>🔌 เชื่อมต่อ</Text>
            </TouchableOpacity>
          </View>

          {serverUrl ? (
            <Text style={styles.currentUrl}>URL ปัจจุบัน: {serverUrl}</Text>
          ) : null}
        </View>
      ) : (
        <View style={styles.flexOne}>
          <WebView 
            ref={webViewRef}
            key={key}
            source={{ 
              uri: serverUrl.includes('?') ? `${serverUrl}&app=true` : `${serverUrl}?app=true`,
              headers: { 'ngrok-skip-browser-warning': 'true' }
            }} 
            style={styles.webview}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            scalesPageToFit={false}
            allowsInlineMediaPlayback={true}
            mixedContentMode="always"
            originWhitelist={['*']}
            pullToRefreshEnabled={true}
            allowsBackForwardNavigationGestures={true}
            onLoadEnd={() => setLoading(false)}
            onError={() => { 
              setLoading(false); 
              setError(true); 
            }}
            onHttpError={(e) => {
              // HTTP error (4xx, 5xx) ก็ให้แสดง error
              if (e.nativeEvent.statusCode >= 400) {
                setLoading(false);
                setError(true);
              }
            }}
            renderLoading={() => (
              <View style={styles.loader}>
                <ActivityIndicator size="large" color="#059669" />
                <Text style={styles.loadingText}>กำลังเปิด WishPlan...</Text>
                <Text style={styles.loadingSubText}>{serverUrl}</Text>
              </View>
            )}
          />

          {/* ปุ่ม ⚙️ สำหรับเปลี่ยน URL */}
          <TouchableOpacity
            style={styles.floatingSettingsBtn}
            onPress={() => setShowConfigModal(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.floatingBtnText}>⚙️</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* URL Settings Modal */}
      <Modal
        visible={showConfigModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowConfigModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>⚙️ เปลี่ยน Dev Server URL</Text>
            <Text style={styles.modalSub}>เปลี่ยน IP หรือ Host ของ Vite Dev Server (port 5173)</Text>

            <TextInput
              style={styles.modalInput}
              value={editingUrl}
              onChangeText={setEditingUrl}
              placeholder="http://192.168.x.x:5173"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalCancelBtn]}
                onPress={() => setShowConfigModal(false)}
              >
                <Text style={styles.modalCancelText}>ยกเลิก</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBtn, styles.modalSaveBtn]}
                onPress={() => handleApplyUrl(editingUrl)}
              >
                <Text style={styles.modalSaveText}>เชื่อมต่อ</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#059669',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
  },
  flexOne: {
    flex: 1,
    position: 'relative',
  },
  webview: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  loader: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  loadingText: {
    color: '#059669',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loadingSubText: {
    color: '#94a3b8',
    fontSize: 12,
  },
  floatingSettingsBtn: {
    position: 'absolute',
    bottom: 24,
    right: 18,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
  },
  floatingBtnText: {
    fontSize: 20,
  },
  errorContainer: {
    flex: 1,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  errorIcon: {
    fontSize: 52,
    marginBottom: 4,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  errorSub: {
    fontSize: 13,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 20,
  },
  boldText: {
    fontWeight: 'bold',
    color: '#0f172a',
  },
  tipsBox: {
    backgroundColor: '#f0fdf4',
    borderColor: '#bbf7d0',
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    width: '100%',
    maxWidth: 340,
    marginVertical: 4,
    gap: 4,
  },
  tipsTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#166534',
    marginBottom: 4,
  },
  tipItem: {
    fontSize: 11,
    color: '#15803d',
    lineHeight: 18,
  },
  codeText: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontWeight: 'bold',
    color: '#059669',
  },
  labelText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#475569',
    alignSelf: 'flex-start',
    marginBottom: -6,
  },
  inputUrl: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#f1f5f9',
    borderColor: '#cbd5e1',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: '#0f172a',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    textAlign: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  btn: {
    paddingHorizontal: 28,
    paddingVertical: 13,
    borderRadius: 14,
  },
  retryBtn: {
    backgroundColor: '#059669',
  },
  resetBtn: {
    backgroundColor: '#f1f5f9',
  },
  retryText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  resetBtnText: {
    color: '#475569',
    fontWeight: '600',
    fontSize: 13,
  },
  currentUrl: {
    fontSize: 10,
    color: '#94a3b8',
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    maxWidth: 320,
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    gap: 12,
  },
  modalTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  modalSub: {
    fontSize: 12,
    color: '#64748b',
  },
  modalInput: {
    backgroundColor: '#f1f5f9',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    color: '#0f172a',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 6,
  },
  modalBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  modalCancelBtn: {
    backgroundColor: '#f1f5f9',
  },
  modalSaveBtn: {
    backgroundColor: '#059669',
  },
  modalCancelText: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
  },
  modalSaveText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
