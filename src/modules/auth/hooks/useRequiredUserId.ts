import { useSessionStore } from '../store/sesion.store';

/**
 * Id del usuario logueado, para filtrar los datos locales por dueño.
 * Pensado para el grupo (app), donde Stack.Protected garantiza sesión.
 * Durante el logout (mientras las pantallas se desmontan) puede llegar a ser
 * null: se devuelve '' para que las consultas no encuentren nada en vez de romper.
 */
export const useRequiredUserId = (): string => useSessionStore((s) => s.userId) ?? '';
