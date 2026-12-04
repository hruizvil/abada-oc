import { Injectable, effect, inject } from '@angular/core';
import { User } from 'firebase/auth';
import {
  Timestamp,
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import { FirestoreService } from '../../core/services/firestore.service';
import { AuthService } from '../../core/services/auth.service';
import { Card, CardProduct, LedgerEntry, MemberProfile, PendingPayment } from './member.model';

/**
 * Member-area data access (profile + class cards). Lives under features/member and is
 * only used by the lazy member page, so importing `firebase/firestore` here keeps that
 * SDK in the member lazy chunk. All of this no-ops on the server (db is null).
 */
@Injectable({ providedIn: 'root' })
export class MemberService {
  private readonly fs = inject(FirestoreService);
  private readonly auth = inject(AuthService);

  /** One profile read per signed-in user, shared by the member and admin shells (an admin hits both). */
  private readonly profiles = new Map<string, Promise<MemberProfile | null>>();

  constructor() {
    effect(() => {
      if (!this.auth.user()) this.profiles.clear(); // signed out: next sign-in reads fresh
    });
  }

  /**
   * Make sure the signed-in user has a profile doc, creating a minimal one on first
   * sign-in. The server rules let a member create only their OWN doc and never set
   * their own role to admin, so new sign-ups are always plain members. Also publishes
   * the role to AuthService so the header/guard can react without touching Firestore.
   */
  ensureProfile(user: User): Promise<MemberProfile | null> {
    let pending = this.profiles.get(user.uid);
    if (!pending) {
      pending = this.readOrCreateProfile(user);
      pending.catch(() => this.profiles.delete(user.uid)); // never cache a failure
      this.profiles.set(user.uid, pending);
    }
    return pending;
  }

  private async readOrCreateProfile(user: User): Promise<MemberProfile | null> {
    const db = this.fs.db;
    if (!db) return null;

    const ref = doc(db, 'members', user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const profile = { uid: user.uid, ...(snap.data() as Omit<MemberProfile, 'uid'>) };
      this.auth.setRole(profile.role);
      return profile;
    }

    await setDoc(ref, {
      email: user.email,
      displayName: user.displayName,
      role: 'member',
      createdAt: serverTimestamp()
    });
    this.auth.setRole('member');
    return {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      role: 'member'
    };
  }

  /** Save the member's own name (rules allow a member to edit their own doc but not its role). */
  async saveName(uid: string, firstName: string, lastName: string): Promise<void> {
    const db = this.fs.db;
    if (!db) return;
    await updateDoc(doc(db, 'members', uid), { firstName, lastName });
    this.profiles.delete(uid); // the shared copy is stale now
  }

  /** All class cards belonging to this member (credits are server-managed, read-only here). */
  async getCards(uid: string): Promise<Card[]> {
    const db = this.fs.db;
    if (!db) return [];
    const q = query(collection(db, 'cards'), where('memberUid', '==', uid));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Card, 'id'>) }));
  }

  /** The member's own check-ins and purchases, newest first (the rules allow reading your own ledger). */
  async getHistory(uid: string): Promise<LedgerEntry[]> {
    const db = this.fs.db;
    if (!db) return [];
    const snap = await getDocs(query(collection(db, 'ledger'), where('memberUid', '==', uid)));
    return snap.docs
      .map((d) => {
        const x = d.data() as Omit<LedgerEntry, 'id' | 'at'> & { at?: Timestamp | null };
        return { ...x, id: d.id, at: x.at?.toDate?.() ?? null };
      })
      .sort((a, b) => (b.at?.getTime() ?? 0) - (a.at?.getTime() ?? 0));
  }

  /** The member's bank payments still clearing, or failed in the last 14 days, newest first. */
  async getPendingPayments(uid: string): Promise<PendingPayment[]> {
    const db = this.fs.db;
    if (!db) return [];
    const snap = await getDocs(query(collection(db, 'pendingPayments'), where('memberUid', '==', uid)));
    const failedCutoff = Date.now() - 14 * 24 * 60 * 60 * 1000;
    return snap.docs
      .map((d) => {
        const x = d.data() as Omit<PendingPayment, 'id' | 'startedAt' | 'updatedAt'> & {
          startedAt?: Timestamp | null;
          updatedAt?: Timestamp | null;
        };
        return { ...x, id: d.id, startedAt: x.startedAt?.toDate?.() ?? null, updatedAt: x.updatedAt?.toDate?.() ?? null };
      })
      .filter((p) => p.status === 'pending' || (p.status === 'failed' && (p.updatedAt?.getTime() ?? 0) > failedCutoff))
      .sort((a, b) => (b.startedAt?.getTime() ?? 0) - (a.startedAt?.getTime() ?? 0));
  }

  /** Buyable card products shown in the store: active, public, ordered. */
  async getCatalog(): Promise<CardProduct[]> {
    const db = this.fs.db;
    if (!db) return [];
    const q = query(collection(db, 'catalog'), where('active', '==', true));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<CardProduct, 'id'>) }))
      .filter((p) => p.visibility !== 'private')
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }
}
