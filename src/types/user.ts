import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'user' | 'admin';

export type ActiveMode = 'guest' | 'host';

/** Document at `users/{userId}` (plan.md, section 5.1). */
export interface User {
  uid: string;
  displayName: string;
  email: string;
  phone: string | null;
  photoUrl: string | null;
  role: UserRole;
  activeMode: ActiveMode;
  suspended: boolean;
  verified: boolean;
  favoriteListingIds: string[];
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

/** Fields a user may edit on their own document (never role, suspended or verified). */
export type UserEditableFields = Pick<
  User,
  'displayName' | 'phone' | 'photoUrl' | 'activeMode' | 'favoriteListingIds'
>;
