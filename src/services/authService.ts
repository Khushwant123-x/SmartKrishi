import { 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  onAuthStateChanged,
  User as FirebaseUser
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";
import { UserProfile, UserRole } from "../types";

const googleProvider = new GoogleAuthProvider();

export const authService = {
  async signInWithGoogle(role: UserRole = "farmer") {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Check if user profile exists
      const userDoc = await getDoc(doc(db, "users", user.uid));
      
      if (!userDoc.exists()) {
        // Create new user profile
        const newProfile: UserProfile = {
          uid: user.uid,
          name: user.displayName || "Anonymous",
          email: user.email || "",
          role: role,
          createdAt: new Date().toISOString(),
        };
        await setDoc(doc(db, "users", user.uid), {
          ...newProfile,
          createdAt: serverTimestamp(),
        });
        return newProfile;
      }
      
      return userDoc.data() as UserProfile;
    } catch (error) {
      console.error("Error signing in with Google:", error);
      throw error;
    }
  },

  async logout() {
    await signOut(auth);
  },

  onAuthChange(callback: (user: FirebaseUser | null) => void) {
    return onAuthStateChanged(auth, callback);
  },

  async getUserProfile(uid: string): Promise<UserProfile | null> {
    const userDoc = await getDoc(doc(db, "users", uid));
    return userDoc.exists() ? (userDoc.data() as UserProfile) : null;
  },

  async updateUserProfile(uid: string, data: Partial<UserProfile>) {
    await setDoc(doc(db, "users", uid), data, { merge: true });
  }
};
