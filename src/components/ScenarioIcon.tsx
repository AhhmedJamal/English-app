"use client";

import React from "react";
import {
  Briefcase,
  Building2,
  Car,
  Coffee,
  Dumbbell,
  Film,
  Handshake,
  Headset,
  Landmark,
  Laptop,
  MapPin,
  MessageSquare,
  Phone,
  Pill,
  Plane,
  ShoppingBag,
  ShoppingCart,
  Stethoscope,
  TrendingUp,
  Users,
  Utensils,
} from "lucide-react";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  cafe: Coffee,
  restaurant: Utensils,
  smalltalk: Handshake,
  shopping: ShoppingBag,
  airport: Plane,
  hotel: Building2,
  directions: MapPin,
  doctor: Stethoscope,
  interview: Briefcase,
  workplace: Laptop,
  phone: Phone,
  supermarket: ShoppingCart,
  taxi: Car,
  gym: Dumbbell,
  friend_catchup: Users,
  bank: Landmark,
  pharmacy: Pill,
  cinema: Film,
  support: Headset,
  negotiation: TrendingUp,
};

export function ScenarioIcon({
  id,
  className = "h-4 w-4",
}: {
  id: string;
  className?: string;
}) {
  const Icon = ICON_MAP[id] || MessageSquare;
  return <Icon className={className} />;
}
