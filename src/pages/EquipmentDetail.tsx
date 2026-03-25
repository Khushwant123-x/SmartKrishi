import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Tractor, MapPin, Star, ShieldCheck, Calendar, Clock, CreditCard, ArrowLeft, CheckCircle2 } from "lucide-react";
import { equipmentService } from "../services/equipmentService";
import { bookingService } from "../services/bookingService";
import { useAuth } from "../hooks/useAuth";
import { useLanguage } from "../contexts/LanguageContext";
import { Equipment } from "../types";
import { formatCurrency, cn } from "../lib/utils";
import { toast } from "react-hot-toast";
import { format, addDays } from "date-fns";

export function EquipmentDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const { t } = useLanguage();
  const [equipment, setEquipment] = useState<Equipment | null>(null);
  const [loading, setLoading] = useState(true);
  const [bookingDate, setBookingDate] = useState(format(addDays(new Date(), 1), "yyyy-MM-dd"));
  const [duration, setDuration] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<"cash" | "digital">("cash");
  const [isBooking, setIsBooking] = useState(false);

  useEffect(() => {
    if (id) {
      loadEquipment();
    }
  }, [id]);

  const loadEquipment = async () => {
    try {
      const result = await equipmentService.getEquipmentById(id!);
      setEquipment(result);
    } catch (error) {
      console.error("Error loading equipment:", error);
      toast.error("Failed to load equipment details");
    } finally {
      setLoading(false);
    }
  };

  const handleBooking = async () => {
    if (!profile || !equipment) {
      toast.error("Please login to book");
      navigate("/login");
      return;
    }

    if (profile.role !== "farmer") {
      toast.error("Only farmers can book equipment");
      return;
    }

    setIsBooking(true);
    try {
      const totalPrice = equipment.price * duration;
      await bookingService.createBooking({
        farmerId: profile.uid,
        farmerName: profile.name,
        ownerId: equipment.ownerId,
        equipmentId: equipment.id,
        equipmentName: equipment.name,
        date: bookingDate,
        duration: duration,
        totalPrice: totalPrice,
        paymentMethod: paymentMethod,
      });
      toast.success("Booking request sent successfully!");
      navigate("/farmer-dashboard");
    } catch (error) {
      toast.error("Failed to create booking");
    } finally {
      setIsBooking(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 flex justify-center">
        <div className="h-12 w-12 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!equipment) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-gray-900">{t.farmer.noEquipment}</h2>
        <button onClick={() => navigate(-1)} className="text-green-600 font-bold mt-4">{t.common.back}</button>
      </div>
    );
  }

  const totalPrice = equipment.price * duration;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 font-medium transition-colors"
      >
        <ArrowLeft className="h-5 w-5" /> {t.common.back}
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Details */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-white rounded-3xl border border-gray-200 overflow-hidden shadow-sm">
            <div className="h-[400px]">
              <img
                src={equipment.imageUrl || `https://picsum.photos/seed/${equipment.type}/1200/800`}
                alt={equipment.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="p-8">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <span className="bg-green-100 text-green-700 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                  {equipment.type}
                </span>
                {equipment.verified && (
                  <span className="bg-blue-100 text-blue-700 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" /> {t.farmer.verifiedLabel}
                  </span>
                )}
                {equipment.createdAt && (new Date().getTime() - new Date(equipment.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000) && (
                  <span className="bg-orange-500 px-4 py-1 rounded-full text-xs font-bold text-white uppercase tracking-wider">
                    {t.farmer.newLabel}
                  </span>
                )}
                <div className="flex items-center gap-1 text-yellow-500 font-bold ml-auto">
                  <Star className="h-5 w-5 fill-current" />
                  <span>{equipment.rating || t.farmer.newLabel} ({equipment.reviewCount || 0} reviews)</span>
                </div>
              </div>

              <h1 className="text-4xl font-black text-gray-900 mb-4">{equipment.name}</h1>
              
              <div className="flex items-center gap-2 text-gray-500 mb-8">
                <MapPin className="h-5 w-5 text-green-600" />
                <span className="text-lg">{equipment.location.address || "Location details available after booking"}</span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-6 bg-gray-50 rounded-2xl border border-gray-100">
                <div>
                  <div className="text-xs text-gray-400 font-bold uppercase mb-1">Condition</div>
                  <div className="font-bold text-gray-900">{equipment.condition}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 font-bold uppercase mb-1">Price</div>
                  <div className="font-bold text-gray-900">{formatCurrency(equipment.price)}/{t.common[`per${equipment.priceUnit.charAt(0).toUpperCase() + equipment.priceUnit.slice(1)}` as keyof typeof t.common]}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 font-bold uppercase mb-1">Availability</div>
                  <div className="font-bold text-green-600">{equipment.availability ? t.common.available : t.common.busy}</div>
                </div>
                <div>
                  <div className="text-xs text-gray-400 font-bold uppercase mb-1">Last Update</div>
                  <div className="font-bold text-gray-900">{format(new Date(equipment.lastConditionUpdate), "MMM d, yyyy")}</div>
                </div>
              </div>

              <div className="mt-8">
                <h3 className="text-xl font-bold text-gray-900 mb-4">About this Equipment</h3>
                <p className="text-gray-600 leading-relaxed">
                  This {equipment.name} is a high-performance {equipment.type} maintained in {equipment.condition} condition. 
                  Perfect for agricultural needs in the local area. The owner, {equipment.ownerName}, is a verified provider on SmartKrishi.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Booking Card */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-xl sticky top-24">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">{t.farmer.bookNow}</h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-green-600" /> {t.farmer.selectDate}
                </label>
                <input
                  type="date"
                  min={format(new Date(), "yyyy-MM-dd")}
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-green-600" /> {t.farmer.duration} ({t.common[`per${equipment.priceUnit.charAt(0).toUpperCase() + equipment.priceUnit.slice(1)}` as keyof typeof t.common]}s)
                </label>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={() => setDuration(Math.max(1, duration - 1))}
                    className="h-10 w-10 rounded-lg border border-gray-200 flex items-center justify-center font-bold hover:bg-gray-50"
                  >
                    -
                  </button>
                  <span className="text-xl font-bold w-8 text-center">{duration}</span>
                  <button 
                    onClick={() => setDuration(duration + 1)}
                    className="h-10 w-10 rounded-lg border border-gray-200 flex items-center justify-center font-bold hover:bg-gray-50"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2 flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-green-600" /> {t.farmer.paymentMethod}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setPaymentMethod("cash")}
                    className={cn(
                      "px-4 py-3 rounded-xl border-2 font-bold text-sm transition-all",
                      paymentMethod === "cash" ? "border-green-600 bg-green-50 text-green-700" : "border-gray-100 text-gray-500"
                    )}
                  >
                    {t.common.cash}
                  </button>
                  <button
                    onClick={() => setPaymentMethod("digital")}
                    className={cn(
                      "px-4 py-3 rounded-xl border-2 font-bold text-sm transition-all",
                      paymentMethod === "digital" ? "border-green-600 bg-green-50 text-green-700" : "border-gray-100 text-gray-500"
                    )}
                  >
                    {t.common.digital}
                  </button>
                </div>
              </div>

              <div className="pt-6 border-t border-gray-100">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-gray-500 font-medium">{t.farmer.totalPrice}</span>
                  <span className="text-3xl font-black text-gray-900">{formatCurrency(totalPrice)}</span>
                </div>
                
                <button
                  onClick={handleBooking}
                  disabled={isBooking || !equipment.availability}
                  className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg hover:bg-green-700 transition-all shadow-lg shadow-green-100 disabled:opacity-50"
                >
                  {isBooking ? "Processing..." : equipment.availability ? t.farmer.bookNow : t.common.busy}
                </button>
                
                <p className="text-center text-xs text-gray-400 mt-4">
                  No payment will be charged until the owner accepts your request.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 p-6 rounded-3xl border border-blue-100 flex gap-4">
            <ShieldCheck className="h-8 w-8 text-blue-600 shrink-0" />
            <div>
              <h4 className="font-bold text-blue-900 text-sm">SmartKrishi Guarantee</h4>
              <p className="text-xs text-blue-700 mt-1">
                We ensure quality equipment and reliable service. Your satisfaction is our priority.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
