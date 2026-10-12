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

const AUTO_URL = 'https://wish-lead.vercel.app';

export default function App() {
  const [serverUrl, setServerUrl] = useState('');
  const [editingUrl, setEditingUrl] = useState('');
  const [_loading, setLoading] = useState(true);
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
      } catch {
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
    } catch {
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
              uri: `${serverUrl}${serverUrl.includes('?') ? '&' : '?'}app=true&_t=${key}`,
              headers: { 
                'ngrok-skip-browser-warning': 'true',
                'Cache-Control': 'no-cache, no-store, must-revalidate',
                'Pragma': 'no-cache'
              }
            }} 
            style={styles.webview}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            cacheEnabled={false}
            cacheMode="LOAD_NO_CACHE"
            incognito={false}
            startInLoadingState={true}
            scalesPageToFit={false}
            allowsInlineMediaPlayback={true}
            mixedContentMode="always"
            originWhitelist={['*']}
            pullToRefreshEnabled={true}
            allowsBackForwardNavigationGestures={true}
            showsVerticalScrollIndicator={false}
            showsHorizontalScrollIndicator={false}
            overScrollMode="never"
            bounces={true}
            scrollEnabled={true}
            injectedJavaScript={`
              (function() {
                var css = '::-webkit-scrollbar, html::-webkit-scrollbar, body::-webkit-scrollbar, #root::-webkit-scrollbar, *::-webkit-scrollbar { display: none !important; width: 0px !important; height: 0px !important; background: transparent !important; } * { -ms-overflow-style: none !important; scrollbar-width: none !important; } html, body, #root { overflow-x: hidden !important; width: 100% !important; max-width: 100% !important; }';
                var head = document.head || document.getElementsByTagName('head')[0];
                var style = document.createElement('style');
                style.type = 'text/css';
                style.appendChild(document.createTextNode(css));
                head.appendChild(style);
              })();
              true;
            `}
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

          {/* Quick Floating Toolbar for Reload & Settings */}
          <View style={styles.floatingBar}>
            <TouchableOpacity 
              style={styles.floatingBtn}
              onPress={() => {
                setKey(prev => prev + 1);
                webViewRef.current?.reload();
              }}
            >
              <Text style={styles.floatingBtnText}>🔄 รีเฟรช</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={styles.floatingBtn}
              onPress={() => {
                setEditingUrl(serverUrl);
                setShowConfigModal(true);
              }}
            >
              <Text style={styles.floatingBtnText}>⚙️ URL</Text>
            </TouchableOpacity>
          </View>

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
  floatingBar: {
    position: 'absolute',
    top: 10,
    right: 12,
    flexDirection: 'row',
    gap: 6,
    zIndex: 999,
  },
  floatingBtn: {
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  floatingBtnText: {
    color: '#ffffff',
    fontSize: 11,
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
