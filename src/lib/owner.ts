import { useApp } from './store';

/** The salon of the signed-in owner, or undefined when nobody is signed in as an owner. */
export function useOwnerSalon() {
  const app = useApp();
  const salon = app.session.role === 'owner' ? app.salons.find((s) => s.id === app.session.salonId) : undefined;
  return { app, salon };
}
