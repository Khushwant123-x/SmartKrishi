import { 
  collection, 
  addDoc, 
  getDocs, 
  getDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  serverTimestamp,
  updateDoc
} from "firebase/firestore";
import { db } from "../firebase";
import { Booking } from "../types";

const BOOKINGS_COLLECTION = "bookings";

export const bookingService = {
  async createBooking(data: Omit<Booking, "id" | "createdAt" | "status" | "paymentStatus">) {
    const docRef = await addDoc(collection(db, BOOKINGS_COLLECTION), {
      ...data,
      status: "pending",
      paymentStatus: "pending",
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  },

  async getFarmerBookings(farmerId: string): Promise<Booking[]> {
    const q = query(
      collection(db, BOOKINGS_COLLECTION),
      where("farmerId", "==", farmerId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
  },

  async getOwnerBookings(ownerId: string): Promise<Booking[]> {
    const q = query(
      collection(db, BOOKINGS_COLLECTION),
      where("ownerId", "==", ownerId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Booking));
  },

  async updateBookingStatus(id: string, status: Booking["status"]) {
    const docRef = doc(db, BOOKINGS_COLLECTION, id);
    await updateDoc(docRef, { status });
  },

  async updatePaymentStatus(id: string, paymentStatus: Booking["paymentStatus"]) {
    const docRef = doc(db, BOOKINGS_COLLECTION, id);
    await updateDoc(docRef, { paymentStatus });
  }
};
