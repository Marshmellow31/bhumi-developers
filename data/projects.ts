export type ProjectStatus = "Ongoing" | "Completed" | "Upcoming";
export type ProjectType = "Residential" | "Commercial" | "Mixed Use" | "Villa" | "Hotel" | "Township";

export interface FloorPlan {
  name: string;
  file: string;
  size?: string;
}

export interface ProjectContact {
  phones: { number: string; label?: string }[];
  email?: string;
}

export interface Project {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  location: string;
  city: string;
  status: ProjectStatus;
  type: ProjectType;
  units: number | string;
  area: string;
  priceRange: {
    min: number;
    max: number;
  };
  completionYear: number;
  image: string;
  gallery: string[];
  highlights: string[];
  description: string;
  amenities: string[];
  featured: boolean;
  brochure?: string;
  floorPlans?: FloorPlan[];
  contact?: ProjectContact;
  video?: string;
  /** Address of the project's 3D walkthrough, a standalone page in /public. */
  tour3d?: string;
  mapUrl?: string;
  coordinates?: { lat: number; lng: number };
  /** Street address for structured data, when it is more precise than `location`. */
  streetAddress?: string;
  /** Hand-written search metadata; falls back to generated values when absent. */
  seo?: {
    title: string;
    description: string;
    keywords?: string[];
  };
}

export const projects: Project[] = [
  {
    id: "7",
    slug: "central-square",
    name: "Central Square",
    streetAddress: "Panch Batti Station Road",
    tagline: "A Landmark Destination for Healthcare & Business",
    seo: {
      title: "Central Square — Shops & Offices for Sale in Bharuch",
      description:
        "Commercial shops, clinics & offices for sale at Panchbatti, Bharuch — 110 units from 450–3,500 sq ft starting ₹32 L. Bharuch's only four-side-open commercial project. Possession 2026.",
      keywords: [
        "shops for sale in Bharuch",
        "commercial property in Bharuch",
        "offices in Panchbatti Bharuch",
        "clinic space for sale Bharuch",
        "showroom in Bharuch",
      ],
    },
    location: "Panchbatti, Bharuch",
    city: "Bharuch",
    status: "Ongoing",
    type: "Commercial",
    units: 110,
    area: "450–3500 sq ft",
    priceRange: { min: 3200000, max: 18000000 },
    completionYear: 2026,
    image: "/images/central-square/Pacnhbatti 505 High 2nd_Cam01-a.webp",
    gallery: [
      "/images/central-square/Pacnhbatti 505 Front_Cam01-a.webp",
      "/images/central-square/Pacnhbatti 505 Gallary Closeup_Cam01-a.webp",
      "/images/central-square/Pacnhbatti 505 Gate_Cam01-a.webp",
      "/images/central-square/Pacnhbatti 505 High 2nd_Cam01-a.webp",
      "/images/central-square/Pacnhbatti 505 Left Corner_Cam01-a.webp",
      "/images/central-square/Pacnhbatti 505 Right_Cam.webp",
      "/images/central-square/Pacnhbatti 505 Shops Closeup_Cam01-a.webp"
    ],
    highlights: ["Health & Wellness Hub", "Clinics & Diagnostic Centres", "Vibrant Retail Plaza", "Ample Multi-level Parking", "State-of-the-art Design", "Prime Location", "All Four Sides Open", "International Engineering Standards"],
    description:
      "Located at Panchbatti, the heart of Bharuch, this project is designed to become the city's most preferred destination for healthcare and business.\n\nBringing together doctors, clinics, diagnostic centres, offices, and retail spaces under one roof, it offers unmatched convenience in one of Bharuch's most established commercial locations.\n\nBeing the only four-side-open commercial project, it enjoys accessibility and visibility, making it a truly landmark address.",
    amenities: [
      "Medical Clinics & OPDs",
      "Diagnostic & Pathology Labs",
      "Pharmacy Retail Spaces",
      "24/7 Security & CCTV",
      "High-speed Elevators",
      "Food Court & Cafes",
      "Power Backup",
    ],
    featured: true,
    brochure: "https://drive.google.com/file/d/1KQQRRrItZKLS7ii29C1MgwMv5KNz7qeK/view",
    video: "/videos/central-square-video.mp4",
    mapUrl: "https://maps.app.goo.gl/exkK4j2W7d1uFoJr7",
    coordinates: { lat: 21.701098, lng: 72.988292 },
    contact: {
      phones: [{ number: "+917283888893", label: "+91 72838 88893" }],
    },
  },
  {
    id: "8",
    slug: "solitaire-pallazzo",
    name: "Solitaire Pallazzo",
    streetAddress: "Opposite Agrim Heights, Near Vrindavan Nursery, Tavra Extension Road, Zadeshwar",
    tour3d: "/solitaire-3d",
    tagline: "3-BHK Luxury Residence",
    seo: {
      title: "Solitaire Pallazzo — 3 BHK Flats in Tavra, Bharuch",
      description:
        "Premium 3 BHK flats in Tavra, Bharuch from ₹60 L — G+14 gated community with 168 residences from 1,011 sq ft, Narmada river views, clubhouse & sky deck. Possession 2027.",
      keywords: [
        "3 BHK flats in Bharuch",
        "flats in Tavra Bharuch",
        "luxury apartments in Bharuch",
        "new residential projects in Bharuch",
        "gated community Bharuch",
      ],
    },
    location: "Tavra, Bharuch",
    city: "Tavra, Bharuch",
    status: "Ongoing",
    type: "Residential",
    units: 168,
    area: "Starting from 1011 sq.feet",
    priceRange: { min: 6000000, max: 24000000 },
    completionYear: 2027,
    image: "/images/solitaire-plaza/Tavra Corner Day-a.webp",
    gallery: [
      "/images/solitaire-plaza/Tavra Corner Day-a.webp",
      "/images/solitaire-plaza/Tavra Foyer Entry_Cam-a.webp",
      "/images/solitaire-plaza/Tavra Gate Night Cam-a.webp",
      "/images/solitaire-plaza/Tavra Gazibo Sitting Cam-v01.webp",
      "/images/solitaire-plaza/Tavra Multy Court Area-v01.webp",
      "/images/solitaire-plaza/Tavra Path Entry Cam-v01.webp",
      "/images/solitaire-plaza/Tavra Play Area-v01.webp",
      "/images/solitaire-plaza/Tavra Rain Darnce Area-v01.webp",
      "/images/solitaire-plaza/Tavra Shop Closeup Night_Cam-v01.webp",
      "/images/solitaire-plaza/Tavra Tarrace Box Cricket Night-v01.webp",
      "/images/solitaire-plaza/Tavra Tarrace Cafe-v01.webp",
      "/images/solitaire-plaza/Tavra Tarrace Pickel Ball Area-v01.webp",
      "/images/solitaire-plaza/Tavra Tarrace Sitting Cam-a.webp",
      "/images/solitaire-plaza/Tavra Top 1st Cam-v01.webp",
      "/images/solitaire-plaza/front-night.webp",
      "/images/solitaire-plaza/entrance-lobby.webp",
      "/images/solitaire-plaza/aerial-night.webp",
      "/images/solitaire-plaza/banquet-hall.webp",
      "/images/solitaire-plaza/indoor-games.webp",
      "/images/solitaire-plaza/gym.webp",
      "/images/solitaire-plaza/landscaped-courtyard.webp",
      "/images/solitaire-plaza/courtyard-aerial.webp",
      "/images/solitaire-plaza/entrance-corridor.webp",
      "/images/solitaire-plaza/balcony-exterior.webp",
      "/images/solitaire-plaza/living-room.webp",
      "/images/solitaire-plaza/living-room-window.webp",
      "/images/solitaire-plaza/balcony-river-view.webp",
      "/images/solitaire-plaza/kitchen-dining.webp",
      "/images/solitaire-plaza/bedroom.webp",
      "/images/solitaire-plaza/rooftop-aerial.webp",
      "/images/solitaire-plaza/rooftop-yoga.webp",
      "/images/solitaire-plaza/aerial-day.webp",
      "/images/solitaire-plaza/Screenshot 2026-06-08 190622.webp",
      "/images/solitaire-plaza/Screenshot 2026-06-08 190936.webp"
    ],
    highlights: [
      "24/7 Security",
      "Stretcher Lifts",
      "Fully Secured Gated Community",
      "Full of Amenities",
      "Basement Parking",
      "Engineering Standard Construction"
    ],
    description:
      "Solitaire Palazzo is a premium G+14 residential development in the prime location of Tavra, offering spacious 3 BHK residences with beautiful views of the Narmada River. Designed for comfortable family living, the project combines well-planned homes, modern amenities, and a convenient location, creating a lifestyle that is both practical and enjoyable.",
    amenities: [
      "Gym",
      "Private Sky Deck",
      "Multi-tier Security System",
      "EV Charging Infrastructure",
      "Clubhouse & Indoor Theater",
      "Attractive Building Design",
      "Drop-off Zone",
      "RCC / Paver Road",
      "Landscaping",
      "Entry Foyer With Reception Desk",
      "Gated Community",
      "24/7 Security",
      "Lightning Arrester",
      "Separate Entry & Exit Points",
      "All Area Covered with CCTV Surveillance",
      "Intercom System",
      "DG Backup For Common Area",
      "Allotted Car Parking",
      "Wi-Fi",
      "Water Softener Plant",
      "Vaastu Friendly",
      "Pickle Ball Court",
      "Basketball Court",
      "Cricket Turf",
      "Children Play Area / Pool",
      "Mandir",
      "Gazebo",
    ],
    featured: true,
    brochure: "https://drive.google.com/file/d/1I5U2tBA4nTIkjfR7Q3RW1zC2IxP__O3e/view",
    contact: {
      phones: [
        { number: "+918511566682", label: "+91 85115 66682" },
        { number: "+918511343554", label: "+91 85113 43554" },
      ],
      email: "sp.info.tavra@gmail.com",
    },
    floorPlans: [
      { name: "Brochure (Parking Layout & Details)", file: "https://drive.google.com/file/d/1_aSlPoux-ht620NBC7wLDTaMNOZi4zW2/view", size: "1.3 MB" },
      { name: "Ground Floor Parking Layout Plan", file: "https://drive.google.com/file/d/1CBu2Bfey1eJSeqGnUAm_5800kn32ENZA/view", size: "1.7 MB" },
      { name: "Ground Floor Shops Layout (107-108)", file: "https://drive.google.com/file/d/1CaN5LKr-2LhxGz_td_spt0KqAY1Jk5Ng/view", size: "2.1 MB" },
      { name: "1st Floor Premium Plan", file: "https://drive.google.com/file/d/15Ud1unvoXBBoKBf5QmhpOJEZP24R9QEu/view", size: "4.2 MB" },
      { name: "2nd Floor Premium Plan", file: "https://drive.google.com/file/d/1p_VNzt5VF02s7lpvYpD55bSlMTP7Bd91/view", size: "7.0 MB" },
      { name: "Typical Floor Layout Plan", file: "https://drive.google.com/file/d/1H-g3t-tYrg4hydk2Mf1uF3R98XoH6JiY/view", size: "5.9 MB" }
    ],
    video: "/videos/solitaire-plaza-video.mp4",
    mapUrl: "https://maps.app.goo.gl/enux3NZQXSRLgSaLA",
    coordinates: { lat: 21.734950, lng: 73.052199 },
  },
  {
    id: "9",
    slug: "city-center",
    name: "City Center",
    tagline: "The Core of Trade and Entertainment",
    seo: {
      title: "City Center Bharuch — Shops & Offices on Station Road",
      description:
        "Bharuch's landmark 6 lakh sq ft commercial destination on Station Road — 430 shops, offices, food court & multiplex. Shops available for rent and purchase.",
      keywords: [
        "shops for rent in Bharuch",
        "City Center Bharuch",
        "commercial complex Bharuch",
        "shops on Station Road Bharuch",
        "office space in Bharuch",
      ],
    },
    location: "Station Road, Bharuch",
    city: "Bharuch",
    status: "Completed",
    type: "Commercial",
    units: 430,
    area: "6 Lakh sq ft",
    priceRange: { min: 2800000, max: 15000000 },
    completionYear: 2023,
    image: "/images/city-center/city-center-1.webp",
    brochure: "https://drive.google.com/file/d/1xKKx4PbhiDYMG6JceUSpbv9-In26SNci/view",
    gallery: [
      "/images/city-center/03.webp",
      "/images/city-center/04.webp",
      "/images/city-center/05.webp",
      "/images/city-center/06.webp",
      "/images/city-center/07.webp",
      "/images/city-center/08.webp",
      "/images/city-center/09.webp",
      "/images/city-center/10.webp",
      "/images/city-center/14.webp",
      "/images/city-center/15.webp",
      "/images/city-center/16.webp",
      "/images/city-center/17.webp",
      "/images/city-center/19.webp",
      "/images/city-center/20.webp",
      "/images/city-center/city-center-night-168.webp",
      "/images/city-center/city-center-night-169.webp",
      "/images/city-center/city-center-night-170.webp",
      "/images/city-center/city-center-night-171.webp",
      "/images/city-center/city-center-night-172.webp",
      "/images/city-center/city-center-1.webp",
      "/images/city-center/city-center-2.webp",
      "/images/city-center/city-center-3.webp",
      "/images/city-center/city-center-4.webp"
    ],
    highlights: ["High-street Retail Stores", "Premium Multiplex & Dining", "Grade-A Office Spaces", "Centrally Located"],
    description:
      "One of Bharuch's biggest commercial destinations. Spread across 6 lakh sq ft, it has shops, offices, food courts, and parking — all under one roof.",
    amenities: [
      "Escalators & Lift Services",
      "Doctor House",
      "Game Zone",
      "Multiplex",
      "Branded Street",
      "Hotels",
      "Education Hub",
      "Dedicated Loading Bays",
      "Multi-cuisine Food Court",
      "Extensive Visitor Parking",
      "100% Power Backup",
      "Professional Property Management",
    ],
    featured: true,
    video: "/videos/city-center/use.mp4",
    mapUrl: "https://maps.app.goo.gl/7Ae4Hvp8iQEayW3m9",
    coordinates: { lat: 21.7036014, lng: 72.9969943 },
  },
  {
    id: "15",
    slug: "fern-series",
    name: "The Fern Series by Marriott",
    tagline: "Premium Hospitality and Comfort",
    seo: {
      title: "The Fern Series by Marriott — Upcoming Hotel in Bharuch",
      description:
        "The Fern Series by Marriott is coming to Bharuch — an upcoming luxury hotel with premium rooms & suites, fine dining, banquet halls, pool & spa by Bhumi Developers.",
      keywords: ["hotels in Bharuch", "Fern hotel Bharuch", "luxury hotel Bharuch", "banquet hall Bharuch"],
    },
    location: "Bharuch",
    city: "Bharuch",
    status: "Upcoming",
    type: "Hotel",
    units: 0,
    area: "Coming Soon",
    priceRange: { min: 0, max: 0 },
    completionYear: 2026,
    image: "/images/fern-series/WhatsApp Image 2026-06-11 at 4.20.56 PM.jpeg",
    gallery: [
      "/images/fern-series/WhatsApp Image 2026-06-11 at 4.20.56 PM.jpeg"
    ],
    highlights: ["Premium Hospitality", "World-class Amenities", "Strategic Location"],
    description: "An upcoming luxury hotel project bringing the renowned Fern Series by Marriott to Bharuch. Promising world-class hospitality, premium accommodations, and state-of-the-art facilities.",
    amenities: [
      "Luxury Rooms & Suites",
      "Fine Dining Restaurants",
      "Banquet & Conference Halls",
      "Swimming Pool & Spa",
      "24/7 Concierge Service"
    ],
    featured: false,
  },
  {
    id: "10",
    slug: "pritam-residency",
    name: "Pritam Residency",
    tagline: "Refined Living in the Heart of Bharuch",
    seo: {
      title: "Pritam Residency — Flats in Maktampur, Bharuch",
      description:
        "Completed residential society in Maktampur, Bharuch — 48 spacious homes from 1,050–1,800 sq ft with landscaped gardens, gym & 24/7 security by Bhumi Developers.",
      keywords: ["flats in Maktampur Bharuch", "residential society in Bharuch", "apartments in Bharuch"],
    },
    location: "Maktampur, Bharuch",
    city: "Bharuch",
    status: "Completed",
    type: "Residential",
    units: 48,
    area: "1050–1800 sq ft",
    priceRange: { min: 0, max: 0 },
    completionYear: 2000,
    image: "/images/pritam-residency/pritam-residency-new.webp",
    gallery: [
      "/images/pritam-residency/pritam-residency-new.webp",
      "/images/pritam-residency/pritam-residency-2.webp"
    ],
    highlights: ["Spacious Residences", "Modern Architecture", "Prime Location", "24/7 Security"],
    description:
      "A warm, well-planned residential society in Bharuch. Spacious homes, a friendly community, and all the basic comforts you need.",
    amenities: [
      "Gymnasium",
      "Children's Play Area",
      "Landscaped Gardens",
      "Covered Parking",
      "Power Backup",
      "24/7 Security",
      "Community Hall",
    ],
    featured: true,
    mapUrl: "https://maps.app.goo.gl/v6f2msKgXWoz7sQ77",
    coordinates: { lat: 21.7060732, lng: 73.0097257 },
  },
  {
    id: "11",
    slug: "bkc2",
    name: "BKC 2",
    tagline: "Upcoming Landmark Building",
    seo: {
      title: "BKC 2 — Upcoming Commercial Project in Mumbai",
      description:
        "BKC 2 by Bhumi Developers — an upcoming 17+ lakh sq ft Mumbai landmark with Grade-A corporate offices, IT hub & premium retail outlets. Completion 2028.",
      keywords: ["commercial project in Mumbai", "Grade A offices Mumbai", "BKC 2"],
    },
    location: "Mumbai",
    city: "Mumbai",
    status: "Upcoming",
    type: "Commercial",
    units: "300+",
    area: "Coming Soon",
    priceRange: { min: 3000000, max: 0 },
    completionYear: 2028,
    image: "/images/bkc2/bkc2-main.jpeg",
    gallery: [
      "/images/bkc2/bkc2-main.jpeg"
    ],
    highlights: ["17+ Lakh Sq Ft", "Major IT Hub", "Grade-A Corporate Offices", "Premium Retail Outlets", "Prime Location"],
    description: "An exciting new project coming to Mumbai. Spanning over 17 lakh square feet, it will be a landmark development with modern design and a prime location.",
    amenities: [
      "State-of-the-art Design",
      "Ample Parking",
      "24/7 Security",
      "Modern Infrastructure"
    ],
    featured: false,
  },
  {
    id: "12",
    slug: "the-resort",
    name: "The Resort",
    tagline: "Your Private Paradise",
    seo: {
      title: "The Resort — Luxury Resort near Imagica, Khalapur",
      description:
        "Upcoming ultra-luxury resort & wellness retreat near Imagica, Khalapur (Mumbai) — lakefront villas, natural waterfalls, spa & eco-friendly architecture by Bhumi Developers.",
      keywords: ["resort near Imagica", "luxury resort Khalapur", "resort near Mumbai"],
    },
    location: "Near Imagica, Mumbai",
    city: "Mumbai",
    status: "Upcoming",
    type: "Hotel",
    units: 0,
    area: "Coming Soon",
    priceRange: { min: 0, max: 0 },
    completionYear: 2028,
    image: "/images/resort/resort-main.jpeg",
    gallery: [
      "/images/resort/resort-main.jpeg"
    ],
    highlights: ["Private Lakefront Villas", "Natural Waterfalls", "Lush Tropical Environment", "Serene Lake Views", "Eco-friendly Architecture", "Luxury Resort Amenities"],
    description: "Located in the green landscapes of Khalapur, Mumbai, this ultra-luxury resort and wellness destination offers a perfect balance of nature and comfort. With a natural pond, a waterfall, and serene surroundings, the resort is designed to provide a peaceful and rejuvenating experience while delivering the highest standards of hospitality and luxury.",
    amenities: [
      "Clubhouse",
      "Swimming Pool",
      "Landscaped Gardens",
      "24/7 Security"
    ],
    featured: false,
  },
  {
    id: "13",
    slug: "gacl-colony",
    name: "GACL Colony",
    tagline: "108 Homes. 7.62 Acres. Since 1995.",
    seo: {
      title: "GACL Colony — Landmark Township in Bharuch (Est. 1995)",
      description:
        "One of Bharuch's largest residential townships of its era — 108 quality homes across 7.62 acres with full infrastructure, delivered by Bhumi Developers in 1995.",
      keywords: ["township in Bharuch", "GACL Colony Bharuch", "residential township Gujarat"],
    },
    location: "GACL Township Area, Bharuch",
    city: "Bharuch",
    status: "Completed",
    type: "Township",
    units: 108,
    area: "7.62 Acres",
    priceRange: { min: 0, max: 0 },
    completionYear: 1995,
    image: "/images/gacl-colony/1.webp",
    gallery: [
      "/images/gacl-colony/1.webp"
    ],
    highlights: ["108 Houses", "7.62 Acres of Land", "Full Infrastructure", "Outright Sale", "Est. 1995"],
    description: "1995 marked a significant milestone for our company with the successful completion of GACL Colony, one of the largest residential projects in Bharuch at the time, with a project value of ₹4 crore. The development set a benchmark for quality residential construction and showcased our ability to execute large-scale projects.\n\nMore than three decades later, GACL Colony continues to stand strong and remains well known for its quality construction, reflecting our commitment to building communities that last for generations.",
    amenities: [
      "Full Road Infrastructure",
      "Water & Drainage Lines",
      "Street Lighting",
      "Boundary Compound",
      "Open Green Spaces",
      "Outright Sale — Clear Title",
    ],
    featured: false,
    mapUrl: "https://maps.app.goo.gl/VXQ8WQzegjZBwQi7A",
    coordinates: { lat: 21.7203322, lng: 72.9826081 },
  },
  {
    id: "14",
    slug: "eminence",
    name: "Eminence",
    tagline: "Elevated Living in the Heart of Vadodara",
    seo: {
      title: "Eminence — Upcoming Premium Flats in Vadodara",
      description:
        "Eminence by Bhumi Developers — premium residential flats coming to Vadodara with modern architecture and thoughtfully designed homes. Floor plans available now.",
      keywords: ["flats in Vadodara", "new residential projects in Vadodara", "apartments in Vadodara"],
    },
    location: "Vadodara",
    city: "Vadodara",
    status: "Upcoming",
    type: "Residential",
    units: 0,
    area: "Coming Soon",
    priceRange: { min: 0, max: 0 },
    completionYear: 2027,
    image: "/images/eminence/Eminence Bliss_1 - Photo.webp",
    floorPlans: [
      { name: "Eminence Floor Plans", file: "https://drive.google.com/file/d/1TlYi5zW_zaiQeAmnSwRta8Vc9a2-gkIl/view" }
    ],
    gallery: [
      "/images/eminence/Eminence Bliss_1 - Photo.webp",
      "/images/eminence/Eminence Bliss_2 - Photo.webp",
      "/images/eminence/Eminence Bliss_3 - Photo.webp",
      "/images/eminence/Eminence Bliss_4 - Photo.webp",
      "/images/eminence/Eminence Bliss_5 - Photo.webp",
      "/images/eminence/Eminence Bliss_6 - Photo.webp",
      "/images/eminence/Eminence Bliss_7 - Photo.webp",
      "/images/eminence/Eminence Bliss_8 - Photo.webp",
      "/images/eminence/Eminence Bliss_9 - Photo.webp",
      "/images/eminence/Eminence Bliss_10 - Photo.webp",
      "/images/eminence/Eminence Bliss_11 - Photo.webp"
    ],
    highlights: ["Premium Residences", "Vadodara Location", "Modern Architecture", "Upcoming Project"],
    description: "A premium residential building coming to Vadodara. Thoughtfully designed for modern living — more details will be shared soon.",
    amenities: [
      "Modern Architecture",
      "Ample Parking",
      "24/7 Security",
      "Landscaped Areas",
    ],
    featured: false,
  },
];

// Featured projects for the homepage — primary slugs shown first, capped at 6.
export const getFeaturedProjects = () => {
  const primarySlugs = ["central-square", "solitaire-pallazzo", "city-center", "fern-series", "the-resort", "bkc2"];
  return projects.filter((p) => primarySlugs.includes(p.slug))
    .sort((a, b) => primarySlugs.indexOf(a.slug) - primarySlugs.indexOf(b.slug))
    .slice(0, 6);
};

export const getProjectBySlug = (slug: string) => projects.find((p) => p.slug === slug);
export const getProjectsByStatus = (status: ProjectStatus) =>
  projects.filter((p) => p.status === status);
