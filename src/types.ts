export type UserRole = "farmer" | "owner" | "admin";

export interface GeoLocation {
  lat: number;
  lng: number;
  address?: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  phone?: string;
  location?: GeoLocation;
  createdAt: string;
}

export interface Equipment {
  id: string;
  ownerId: string;
  ownerName: string;
  type: "tractor" | "harvester" | "rotavator" | "sprayer" | "other";
  name: string;
  price: number;
  priceUnit: "hour" | "day" | "acre";
  location: GeoLocation;
  availability: boolean;
  rating: number;
  reviewCount: number;
  verified: boolean;
  condition: string;
  lastConditionUpdate: string;
  createdAt: string;
  imageUrl?: string;
  distance?: number; // Calculated field
}

export interface Booking {
  id: string;
  farmerId: string;
  farmerName: string;
  ownerId: string;
  equipmentId: string;
  equipmentName: string;
  status: "pending" | "accepted" | "rejected" | "completed" | "cancelled";
  date: string;
  time?: string;
  duration?: number;
  totalPrice: number;
  paymentStatus: "pending" | "paid";
  paymentMethod: "cash" | "digital";
  createdAt: string;
}

export interface Review {
  id: string;
  userId: string;
  userName: string;
  equipmentId: string;
  rating: number;
  comment: string;
  timestamp: string;
}
