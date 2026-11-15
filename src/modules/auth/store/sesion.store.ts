import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';

const TOKEN_KEY = 'token';
const USER_ID_KEY = 'userId';

interface Session {
  token: string;
  userId: string;
}

interface SessionState {
  token: string | null;
  /** Dueño de los datos locales: cada usuario solo ve sus proyectos en SQLite. */
  userId: string | null;
  isHydrated: boolean;
  setSession: (session: Session) => Promise<void>;
  logout: () => Promise<void>;
  hydrate: () => Promise<void>;
}

export const useSessionStore = create<SessionState>((set) => ({
  token: null,
  userId: null,
  isHydrated: false,
  setSession: async ({ token, userId }) => {
    await Promise.all([
      SecureStore.setItemAsync(TOKEN_KEY, token),
      SecureStore.setItemAsync(USER_ID_KEY, userId),
    ]);
    set({ token, userId });
  },
  logout: async () => {
    await Promise.all([
      SecureStore.deleteItemAsync(TOKEN_KEY),
      SecureStore.deleteItemAsync(USER_ID_KEY),
    ]);
    set({ token: null, userId: null });
  },
  hydrate: async () => {
    const [token, userId] = await Promise.all([
      SecureStore.getItemAsync(TOKEN_KEY),
      SecureStore.getItemAsync(USER_ID_KEY),
    ]);

    // Sesiones guardadas antes de existir userId: se pide login de nuevo.
    if (token && !userId) {
      await SecureStore.deleteItemAsync(TOKEN_KEY);
      set({ token: null, userId: null, isHydrated: true });
      return;
    }

    set({ token, userId, isHydrated: true });
  },
}));
