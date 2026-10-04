import React, { useState, useRef } from 'react';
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
  Modal
} from 'react-native';
import { WebView } from 'react-native-webview';
import Constants from 'expo-constants';

// Auto-detect IP from Expo bundler connection, fallback to local machine IP
const getAutoDetectedServerUrl = () => {
  const hostUri = Constants.expoConfig?.hostUri || Constants.manifest2?.extra?.expoClient?.hostUri || '';
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    if (ip && ip !== 'localhost' && ip !== '127.0.0.1') {
      return `http://${ip}:5173`;
    }
  }
  return 'http://172.31.30.233:5173';
};

const INITIAL_URL = getAutoDetectedServerUrl();

export default function App() {
  const [serverUrl, setServerUrl] = useState(INITIAL_URL);
  const [editingUrl, setEditingUrl] = useState(INITIAL_URL);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [key, setKey] = useState(1);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const webViewRef = useRef(null);

  const handleApplyUrl = (newUrl) => {
    let clean = newUrl.trim();
    if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
      clean = `http://${clean}`;
    }
    setServerUrl(clean);
    setEditingUrl(clean);
    setError(false);
    setLoading(true);
    setShowConfigModal(false);
    setKey(prev => prev + 1);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#059669" />

      {error ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorIcon}>📡</Text>
          <Text style={styles.errorTitle}>ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้</Text>
          <Text style={styles.errorSub}>
            URL ปัจจุบัน: <Text style={styles.boldText}>{serverUrl}</Text>
          </Text>

          <View style={styles.tipsBox}>
            <Text style={styles.tipsTitle}>💡 วิธีแก้ไขเบื้องต้น:</Text>
            <Text style={styles.tipItem}>1. ตรวจสอบว่าในคอมพิวเตอร์กำลังรัน <Text style={styles.codeText}>npm run dev</Text> อยู่หรือไม่</Text>
            <Text style={styles.tipItem}>2. ตรวจสอบว่ามือถือและคอมพิวเตอร์เชื่อมต่อ Wi-Fi วงเดียวกัน</Text>
            <Text style={styles.tipItem}>3. หรือใส่ URL ภายนอก (เช่น Ngrok / Cloudflare Tunnel) ด้านล่าง</Text>
          </View>

          <TextInput
            style={styles.inputUrl}
            value={editingUrl}
            onChangeText={setEditingUrl}
            placeholder="http://172.31.30.233:5173"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <View style={styles.buttonRow}>
            <TouchableOpacity 
              style={[styles.btn, styles.resetBtn]}
              onPress={() => setEditingUrl(getAutoDetectedServerUrl())}
            >
              <Text style={styles.resetBtnText}>รีเซ็ตเป็น Auto IP</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.btn, styles.retryBtn]} 
              onPress={() => handleApplyUrl(editingUrl)}
            >
              <Text style={styles.retryText}>ลองเชื่อมต่อใหม่</Text>
            </TouchableOpacity>
          </View>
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
            scalesPageToFit={true}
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
            renderLoading={() => (
              <View style={styles.loader}>
                <ActivityIndicator size="large" color="#059669" />
                <Text style={styles.loadingText}>กำลังเปิด WishPlan...</Text>
                <Text style={styles.loadingSubText}>{serverUrl}</Text>
              </View>
            )}
          />

          {/* Floating settings gear icon - Hidden to prevent blocking UI */}
          {/* 
          <TouchableOpacity
            style={styles.floatingSettingsBtn}
            onPress={() => setShowConfigModal(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.floatingBtnText}>⚙️</Text>
          </TouchableOpacity> 
          */}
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
            <Text style={styles.modalTitle}>⚙️ ตั้งค่า Server URL</Text>
            <Text style={styles.modalSub}>เปลี่ยน IP หรือ Host ของ Vite Dev Server</Text>

            <TextInput
              style={styles.modalInput}
              value={editingUrl}
              onChangeText={setEditingUrl}
              placeholder="http://172.31.30.233:5173"
              autoCapitalize="none"
              autoCorrect={false}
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
                <Text style={styles.modalSaveText}>เชื่อมต่อใหม่</Text>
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
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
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
    fontSize: 48,
    marginBottom: 4,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#e11d48',
  },
  errorSub: {
    fontSize: 12,
    color: '#64748b',
    textAlign: 'center',
  },
  boldText: {
    fontWeight: 'bold',
    color: '#0f172a',
  },
  tipsBox: {
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
    borderWidth: 1,
    borderRadius: 12,
    padding: 14,
    width: '100%',
    maxWidth: 340,
    marginVertical: 4,
  },
  tipsTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#334155',
    marginBottom: 6,
  },
  tipItem: {
    fontSize: 11,
    color: '#64748b',
    lineHeight: 18,
  },
  codeText: {
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    fontWeight: 'bold',
    color: '#059669',
  },
  inputUrl: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#f1f5f9',
    borderColor: '#cbd5e1',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 13,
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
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
    fontSize: 13,
  },
  resetBtnText: {
    color: '#475569',
    fontWeight: '600',
    fontSize: 13,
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
