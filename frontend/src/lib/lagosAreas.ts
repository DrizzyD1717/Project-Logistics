// Approximate neighbourhood centres. A map picker replaces this in a later slice.
export interface Area {
  name: string;
  lat: number;
  lng: number;
}

export const LAGOS_AREAS: Area[] = [
  { name: "Agege", lat: 6.62, lng: 3.32 },
  { name: "Ajah", lat: 6.4698, lng: 3.5852 },
  { name: "Apapa", lat: 6.4489, lng: 3.3586 },
  { name: "Festac", lat: 6.4668, lng: 3.2817 },
  { name: "Gbagada", lat: 6.5547, lng: 3.3897 },
  { name: "Ikeja", lat: 6.6018, lng: 3.3515 },
  { name: "Ikorodu", lat: 6.6194, lng: 3.5105 },
  { name: "Ikoyi", lat: 6.4515, lng: 3.435 },
  { name: "Isolo", lat: 6.524, lng: 3.319 },
  { name: "Lekki Phase 1", lat: 6.4478, lng: 3.4723 },
  { name: "Magodo", lat: 6.6258, lng: 3.3902 },
  { name: "Maryland", lat: 6.5719, lng: 3.3646 },
  { name: "Ogba", lat: 6.631, lng: 3.335 },
  { name: "Ojota", lat: 6.5833, lng: 3.3833 },
  { name: "Oshodi", lat: 6.5568, lng: 3.3467 },
  { name: "Surulere", lat: 6.4969, lng: 3.3556 },
  { name: "Victoria Island", lat: 6.4281, lng: 3.4219 },
  { name: "Yaba", lat: 6.5095, lng: 3.3711 },
];
