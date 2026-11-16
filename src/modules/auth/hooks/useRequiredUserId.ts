import { useSessionStore } from '../store/sesion.store';

export const useRequiredUserId = (): string => useSessionStore((s) => s.userId) ?? '';
