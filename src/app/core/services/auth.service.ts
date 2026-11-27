import { Injectable, computed, effect, signal } from '@angular/core';

export interface User {
  id: number;
  name: string;
  email: string;
  /** OAB registration shown in the profile */
  oab: string;
  /** role within the firm, e.g. "Advogado(a)" / "Sócio(a)" */
  role: string;
  /** law firm name */
  firm: string;
}

/** Suggested demo account shown on the login screen. Any email/password works. */
export const DEMO_CREDENTIALS = { email: 'advogado@escritorio.com', password: 'demo123' };

const STORAGE_KEY = 'le-auth';

function loadPersisted(): User | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as { state?: { user?: User | null }; user?: User | null };
      return parsed.state?.user ?? parsed.user ?? null;
    }
  } catch {}
  return null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<User | null>(loadPersisted());
  readonly isAuthenticated = computed(() => this.user() !== null);

  constructor() {
    effect(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ user: this.user() }));
      } catch {}
    });
  }

  // Mock auth: any non-empty email/password logs in.
  async login(email: string, password: string): Promise<boolean> {
    await new Promise((r) => setTimeout(r, 500));
    if (!email || !password) return false;
    const isDemo = email === DEMO_CREDENTIALS.email;
    const raw = email.split('@')[0].replace(/[._-]/g, ' ') || 'Advogado';
    const name = isDemo ? 'Dra. Helena Vasconcelos' : raw.charAt(0).toUpperCase() + raw.slice(1);
    this.user.set({
      id: 1,
      name,
      email,
      oab: 'OAB/SP 142.380',
      role: 'Advogado(a) responsável',
      firm: 'Vasconcelos & Tavares Advocacia',
    });
    return true;
  }

  async register(name: string, email: string, password: string): Promise<boolean> {
    await new Promise((r) => setTimeout(r, 500));
    if (!name || !email || !password) return false;
    this.user.set({ id: 1, name, email, oab: 'OAB/SP 000.000', role: 'Administrador(a)', firm: 'Meu Escritório' });
    return true;
  }

  logout() {
    this.user.set(null);
  }

  updateProfile(patch: Partial<User>) {
    const user = this.user();
    if (!user) return;
    this.user.set({ ...user, ...patch });
  }
}
