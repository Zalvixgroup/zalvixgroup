export interface GorakhpurAreaOption {
  id: string;
  name: string;
  pincode?: string | null;
}

export interface PincodeAreaGroup {
  label: string;
  pincode: string;
  items: GorakhpurAreaOption[];
}

export const OTHER_AREA_VALUE = "Other Gorakhpur Area";

export const FALLBACK_GORAKHPUR_AREAS: GorakhpurAreaOption[] = [
  { id: "fb_273001_1", name: "Golghar", pincode: "273001" },
  { id: "fb_273001_2", name: "Civil Lines", pincode: "273001" },
  { id: "fb_273001_3", name: "Bank Road", pincode: "273001" },
  { id: "fb_273001_4", name: "Betiahata", pincode: "273001" },
  { id: "fb_273001_5", name: "Bilandpur", pincode: "273001" },
  { id: "fb_273001_6", name: "Buxipur", pincode: "273001" },
  { id: "fb_273001_7", name: "Alinagar", pincode: "273001" },
  { id: "fb_273001_8", name: "Dharamshala Bazar", pincode: "273001" },
  { id: "fb_273001_9", name: "Allahadadpur", pincode: "273001" },
  { id: "fb_273002_1", name: "Airport / A.P. Station", pincode: "273002" },
  { id: "fb_273002_2", name: "Kusumhi Bazar", pincode: "273002" },
  { id: "fb_273003_1", name: "Rapti Nagar", pincode: "273003" },
  { id: "fb_273003_2", name: "Arogya Mandir", pincode: "273003" },
  { id: "fb_273004_1", name: "Basharatpur", pincode: "273004" },
  { id: "fb_273004_2", name: "Shahpur", pincode: "273004" },
  { id: "fb_273004_3", name: "Ashok Nagar", pincode: "273004" },
  { id: "fb_273005_1", name: "Gita Press", pincode: "273005" },
  { id: "fb_273005_2", name: "Rajghat", pincode: "273005" },
  { id: "fb_273005_3", name: "Urdu Bazar / Turkmanpur", pincode: "273005" },
  { id: "fb_273006_1", name: "Asuran Chowk", pincode: "273006" },
  { id: "fb_273006_2", name: "Gita Vatika", pincode: "273006" },
  { id: "fb_273007_1", name: "Fertilizer Colony / Nakaha", pincode: "273007" },
  { id: "fb_273007_2", name: "Bargadwa", pincode: "273007" },
  { id: "fb_273007_3", name: "Vikas Nagar", pincode: "273007" },
  { id: "fb_273008_1", name: "Mohaddipur", pincode: "273008" },
  { id: "fb_273008_2", name: "Kunraghat", pincode: "273008" },
  { id: "fb_273008_3", name: "AIIMS Gorakhpur", pincode: "273008" },
  { id: "fb_273009_1", name: "Paidleganj", pincode: "273009" },
  { id: "fb_273009_2", name: "Gorakhpur University (DDUGU)", pincode: "273009" },
  { id: "fb_273010_1", name: "Khorabar", pincode: "273010" },
  { id: "fb_273010_2", name: "MMMUT / Singharia", pincode: "273010" },
  { id: "fb_273010_3", name: "Deoria Bypass / Rail Vihar", pincode: "273010" },
  { id: "fb_273012_1", name: "Railway Station / Railway Colony", pincode: "273012" },
  { id: "fb_273013_1", name: "Medical College Road", pincode: "273013" },
  { id: "fb_273013_2", name: "Chargawan", pincode: "273013" },
  { id: "fb_273013_3", name: "Gulharia", pincode: "273013" },
  { id: "fb_273013_4", name: "Jhungia Bazar", pincode: "273013" },
  { id: "fb_273014_1", name: "Padri Bazar", pincode: "273014" },
  { id: "fb_273014_2", name: "PAC Camp", pincode: "273014" },
  { id: "fb_273014_3", name: "Jungle Salikram", pincode: "273014" },
  { id: "fb_273015_1", name: "Gorakhnath", pincode: "273015" },
  { id: "fb_273015_2", name: "Suryakund", pincode: "273015" },
  { id: "fb_273015_3", name: "Rajendra Nagar", pincode: "273015" },
  { id: "fb_273015_4", name: "Jatepur North", pincode: "273015" },
  { id: "fb_273016_1", name: "Rustampur", pincode: "273016" },
  { id: "fb_273016_2", name: "Transport Nagar", pincode: "273016" },
  { id: "fb_273016_3", name: "Nausad", pincode: "273016" },
  { id: "fb_273016_4", name: "Bahrampur", pincode: "273016" },
  { id: "fb_273017_1", name: "Taramandal", pincode: "273017" },
  { id: "fb_273017_2", name: "Nauka Vihar / Ramgarh Tal", pincode: "273017" },
  { id: "fb_273209_1", name: "GIDA", pincode: "273209" },
  { id: "fb_273209_2", name: "Sahjanwa", pincode: "273209" },
  { id: "fb_other", name: OTHER_AREA_VALUE, pincode: "273001" },
];

/**
 * Groups Gorakhpur serviceable localities by PIN code in ascending order,
 * keeping "Other Gorakhpur Area" at the bottom of the dropdown.
 */
export function groupAreasByPincode(
  areas: GorakhpurAreaOption[]
): PincodeAreaGroup[] {
  const source = areas.length > 0 ? areas : FALLBACK_GORAKHPUR_AREAS;
  const byPin = new Map<string, GorakhpurAreaOption[]>();
  const others: GorakhpurAreaOption[] = [];

  for (const area of source) {
    if (area.name === OTHER_AREA_VALUE) {
      others.push(area);
      continue;
    }
    const pin = (area.pincode || "273001").trim();
    const bucket = byPin.get(pin) || [];
    bucket.push(area);
    byPin.set(pin, bucket);
  }

  const groups: PincodeAreaGroup[] = Array.from(byPin.entries())
    .sort(([pinA], [pinB]) => pinA.localeCompare(pinB))
    .map(([pincode, items]) => ({
      pincode,
      label: `PIN ${pincode}`,
      items,
    }));

  if (others.length > 0) {
    groups.push({
      pincode: "other",
      label: "Other Gorakhpur Area",
      items: others,
    });
  }

  return groups;
}

export function resolveFinalArea(selectedArea: string, customArea: string): string {
  if (selectedArea === OTHER_AREA_VALUE && customArea.trim().length > 0) {
    return `Other: ${customArea.trim()}`.slice(0, 100);
  }
  return selectedArea;
}
