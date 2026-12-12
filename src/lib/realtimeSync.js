import { isSupabaseConfigured, supabase } from './supabase';

// ID unik per tab/device agar tidak memproses ulang siaran milik sendiri (mencegah echo loop)
export const CLIENT_ID = `client-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

const LOCAL_CHANNEL_NAME = 'lestari_live_sync_v1';
const SUPABASE_CHANNEL_NAME = 'lestari-live-sync';
const REALTIME_TABLES = [
  'lestari_live_state',
  'children',
  'measurements',
  'posyandu_schedules',
  'mpasi_ingredients',
  'whatsapp_messages',
  'activity_logs',
];

/**
 * Mengelola koneksi sinkronisasi real-time:
 * - Jika Supabase dikonfigurasi (.env valid): menyambung ke Supabase Realtime (broadcast antar-device + postgres_changes)
 * - Selalu menyalakan BroadcastChannel lokal untuk sinkronisasi instan antar-tab di browser yang sama
 */
export function createRealtimeSyncManager({ onRemoteState, onDatabaseChange, onStatusChange }) {
  let localChannel = null;
  let supabaseChannel = null;
  let isDisposed = false;

  // 1. Layer Lokal: BroadcastChannel (sinkron antar-tab di browser yang sama tanpa refresh)
  if (typeof window !== 'undefined' && typeof BroadcastChannel !== 'undefined') {
    localChannel = new BroadcastChannel(LOCAL_CHANNEL_NAME);
    localChannel.onmessage = (event) => {
      const msg = event?.data;
      if (!msg || msg.senderId === CLIENT_ID) return;
      if (msg.type === 'STATE_UPDATE' && msg.payload) {
        onRemoteState?.(msg.payload, {
          source: 'tab-lain',
          summary: msg.summary || 'Data diperbarui dari tab lain',
          timestamp: msg.timestamp,
        });
      }
    };
  }

  // Fallback event 'storage' untuk browser yang tidak mendukung BroadcastChannel
  const handleStorageEvent = (e) => {
    if (e.key !== 'lestari_app_state_v2' || !e.newValue) return;
    try {
      const parsed = JSON.parse(e.newValue);
      if (parsed?._lastSenderId === CLIENT_ID) return;
      onRemoteState?.(parsed, {
        source: 'tab-lain',
        summary: 'Data tersinkronisasi dari tab lain',
        timestamp: parsed?._updatedAt || Date.now(),
      });
    } catch {
      // abaikan JSON rusak
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', handleStorageEvent);
  }

  // 2. Layer Cloud: Supabase Realtime (sinkron antar-device berbeda: HP <-> Laptop <-> Admin)
  if (isSupabaseConfigured && supabase) {
    onStatusChange?.('connecting');
    let channel = supabase.channel(SUPABASE_CHANNEL_NAME, {
      config: {
        broadcast: { self: false },
      },
    });

    // Terima siaran perubahan state real-time dari perangkat lain
    channel = channel.on('broadcast', { event: 'state_sync' }, ({ payload }) => {
      if (!payload || payload.senderId === CLIENT_ID) return;
      if (payload.state) {
        onRemoteState?.(payload.state, {
          source: 'device-lain',
          summary: payload.summary || 'Data diperbarui dari perangkat lain',
          timestamp: payload.timestamp || Date.now(),
        });
      }
    });

    // Dengarkan perubahan tabel PostgreSQL secara langsung (termasuk lestari_live_state & perangkat IoT ESP32)
    for (const table of REALTIME_TABLES) {
      channel = channel.on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        (change) => {
          if (table === 'lestari_live_state') {
            const incomingPayload = change?.new?.payload;
            if (!incomingPayload || incomingPayload._senderId === CLIENT_ID) return;
            onRemoteState?.(
              {
                ...incomingPayload,
                _cloudUpdatedAt: change?.new?.updated_at || incomingPayload._updatedAt,
              },
              {
                source: 'cloud-db',
                summary: incomingPayload._summary || 'Data tersimpan dari perangkat lain',
                timestamp: incomingPayload._updatedAt || Date.now(),
              }
            );
            return;
          }
          onDatabaseChange?.(table, change);
        }
      );
    }

    supabaseChannel = channel.subscribe((status) => {
      if (isDisposed) return;
      if (status === 'SUBSCRIBED') {
        onStatusChange?.('cloud_live');
      } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
        onStatusChange?.('cloud_error');
      } else {
        onStatusChange?.('connecting');
      }
    });
  } else {
    onStatusChange?.('local_live');
  }

  // Fungsi mengirim pembaruan state ke seluruh tab & perangkat lain
  const publishState = async (sharedState, summary = 'Pembaruan data LESTARI') => {
    const timestamp = Date.now();

    // Kirim ke tab lain di browser yang sama
    if (localChannel) {
      try {
        localChannel.postMessage({
          type: 'STATE_UPDATE',
          senderId: CLIENT_ID,
          summary,
          timestamp,
          payload: sharedState,
        });
      } catch {
        // abaikan jika channel tertutup
      }
    }

    // Kirim ke perangkat lain via Supabase Realtime Broadcast (jika terhubung)
    if (supabaseChannel && isSupabaseConfigured) {
      try {
        await supabaseChannel.send({
          type: 'broadcast',
          event: 'state_sync',
          payload: {
            senderId: CLIENT_ID,
            summary,
            timestamp,
            state: sharedState,
          },
        });
      } catch {
        // abaikan error jaringan sementara
      }
    }
  };

  // Bersihkan seluruh listener saat unmount
  const destroy = () => {
    isDisposed = true;
    if (localChannel) {
      localChannel.close();
      localChannel = null;
    }
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorageEvent);
    }
    if (supabaseChannel && supabase) {
      supabase.removeChannel(supabaseChannel);
      supabaseChannel = null;
    }
  };

  return { publishState, destroy };
}

/**
 * Opsional: Simpan & ambil snapshot state di tabel Supabase `lestari_live_state`
 * agar perangkat baru yang baru membuka website langsung menerima kondisi data terbaru.
 */
export async function fetchCloudStateSnapshot() {
  if (!isSupabaseConfigured || !supabase) return null;
  try {
    const { data, error } = await supabase
      .from('lestari_live_state')
      .select('payload, updated_at')
      .eq('id', 'posyandu-lestari-ngadijayan')
      .maybeSingle();

    if (error || !data?.payload) return null;
    return {
      ...data.payload,
      _cloudUpdatedAt: data.updated_at || data.payload._updatedAt || null,
    };
  } catch {
    return null;
  }
}

export async function saveCloudStateSnapshot(payload, summary = 'Pembaruan data LESTARI') {
  if (!isSupabaseConfigured || !supabase) return false;
  try {
    const stampedPayload = {
      ...payload,
      _senderId: CLIENT_ID,
      _updatedAt: payload._updatedAt || Date.now(),
      _summary: summary,
    };
    const { error } = await supabase.from('lestari_live_state').upsert({
      id: 'posyandu-lestari-ngadijayan',
      payload: stampedPayload,
      updated_at: new Date().toISOString(),
    });
    return !error;
  } catch {
    return false;
  }
}
