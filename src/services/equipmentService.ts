import { 
  collection, 
  addDoc, 
  getDocs, 
  getDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  limit, 
  serverTimestamp,
  updateDoc,
  deleteDoc
} from "firebase/firestore";
import { db } from "../firebase";
import { Equipment, GeoLocation } from "../types";
import { calculateDistance } from "../lib/utils";

const EQUIPMENT_COLLECTION = "equipment";

export const equipmentService = {
  async addEquipment(data: Omit<Equipment, "id" | "createdAt" | "rating" | "reviewCount" | "verified">) {
    const docRef = await addDoc(collection(db, EQUIPMENT_COLLECTION), {
      ...data,
      rating: 0,
      reviewCount: 0,
      verified: false,
      createdAt: serverTimestamp(),
      lastConditionUpdate: serverTimestamp(),
    });
    return docRef.id;
  },

  async getEquipmentById(id: string): Promise<Equipment | null> {
    const docRef = doc(db, EQUIPMENT_COLLECTION, id);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? ({ id: docSnap.id, ...docSnap.data() } as Equipment) : null;
  },

  async getOwnerEquipment(ownerId: string): Promise<Equipment[]> {
    const q = query(
      collection(db, EQUIPMENT_COLLECTION),
      where("ownerId", "==", ownerId),
      orderBy("createdAt", "desc")
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Equipment));
  },

  async searchEquipment(location: GeoLocation, type?: string): Promise<Equipment[]> {
    let q = query(collection(db, EQUIPMENT_COLLECTION), where("availability", "==", true));
    
    if (type && type !== "all") {
      q = query(q, where("type", "==", type));
    }

    const querySnapshot = await getDocs(q);
    const equipment = querySnapshot.docs.map(doc => {
      const data = doc.data() as Equipment;
      const distance = calculateDistance(
        location.lat,
        location.lng,
        data.location.lat,
        data.location.lng
      );
      return { id: doc.id, ...data, distance };
    });

    // Sort by distance
    return equipment.sort((a, b) => (a.distance || 0) - (b.distance || 0));
  },

  async updateEquipment(id: string, data: Partial<Equipment>) {
    const docRef = doc(db, EQUIPMENT_COLLECTION, id);
    await updateDoc(docRef, {
      ...data,
      lastConditionUpdate: serverTimestamp(),
    });
  },

  async deleteEquipment(id: string) {
    await deleteDoc(doc(db, EQUIPMENT_COLLECTION, id));
  }
};
