/* ==========================================================================
   SJ SCIENCE & MATHS INSTITUTION - DATA STORE & FIREBASE SERVICES
   ========================================================================== */

import { db, auth } from './firebase';
import { collection, doc, setDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  reauthenticateWithCredential,
  EmailAuthProvider,
  updatePassword,
  sendPasswordResetEmail,
  onAuthStateChanged,
  User,
} from 'firebase/auth';

export interface Product {
  id: string;
  productCode: string;
  name: string;
  category: string;
  price: number;
  priceFormatted: string;
  stockStatus: string;
  image: string;
  featured: boolean;
  bestSeller: boolean;
  newArrival: boolean;
  description: string;
  modelCode?: string;
  targetLevel?: string;
  features?: string[];
  learningPurpose?: string;
  order?: number;
  productNumber?: number;
  orderIndex?: number;
}

export interface Announcement {
  id: string;
  title: string;
  date: string;
  image: string;
  shortDesc: string;
  published: boolean;
  order: number;
}

export interface Banner {
  id: string;
  title: string;
  image: string;
  subtitle: string;
  tag: string;
  contactNumber: string;
  description: string;
}

export interface AdminConfig {
  username: string;
  email: string;
  password: string;
}

// 48 INITIAL PRODUCTS DATASET
export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'SJ-001',
    productCode: 'SJ-001',
    name: 'LED Linear Function Graph Board',
    category: 'Graph Boards',
    price: 5000,
    priceFormatted: 'LKR 5,000',
    stockStatus: 'In Stock',
    image: '/images/Graph-Board-1.jpg',
    featured: true,
    bestSeller: true,
    newArrival: true,
    description: 'Interactive LED illuminated graph display board for linear functions (y = -2x, y = x+3, y = x, y = ½ x) with built-in toggle switch panel. Model: Precision Graphics PG-EM-01.',
    modelCode: 'Precision Graphics PG-EM-01',
    targetLevel: 'Grade 8 to G.C.E. O/L & A/L Pure Mathematics',
    features: ['4-Channel LED Toggle Switch Panel', 'High-contrast Cartesian Grid (-4 to +4 x, -6 to +7 y)', 'Low Voltage DC Powered'],
    learningPurpose: 'Helps students visualize gradients (positive vs negative slope) and y-intercepts (c) in real-time.'
  },
  {
    id: 'SJ-002',
    productCode: 'SJ-002',
    name: 'LED Parabola & Quadratic Graph Board',
    category: 'Graph Boards',
    price: 5000,
    priceFormatted: 'LKR 5,000',
    stockStatus: 'In Stock',
    image: '/images/Graph-Board-2.jpg',
    featured: true,
    bestSeller: true,
    newArrival: true,
    description: 'Multi-color LED illuminated quadratic function board showcasing parabolic curves (y = ¼ x² + 8, y = x², y = x² - 3, y = -x² + 7) with rocker switch control box. Model: Precision Graphics PG-EM-02.',
    modelCode: 'Precision Graphics PG-EM-02',
    targetLevel: 'G.C.E. O/L & G.C.E. A/L Combined Mathematics',
    features: ['Multi-color LED illuminated curved strips', 'Selective equation lighting switch box', 'Cartesian Grid (-4 to +4 x, -4 to +13 y)'],
    learningPurpose: 'Teaches vertical shifting, curve steepness coefficient (a), and downward inverted parabolas.'
  },
  {
    id: 'SJ-003',
    productCode: 'SJ-003',
    name: 'Wooden Regular Hexagon Board (ஒழுங்கான அறுகோணி)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-01.jpg',
    featured: true,
    bestSeller: true,
    newArrival: true,
    description: 'Eco-friendly wooden geometry board with Tamil engraving "ஒழுங்கான அறுகோணி" teaching regular hexagon properties, equal side markers, and removable colored corner pieces demonstrating 120° interior angles.',
    modelCode: 'SJ-GEO-01',
    targetLevel: 'Grades 6 - 11 Geometry',
    features: ['Solid wood frame & base', 'Tamil & English bilingual markings', 'Removable color-coded corner pieces & pegs'],
    learningPurpose: 'Demonstrates regular polygon attributes and interior angle sum calculation: (6-2) × 180° = 720°.'
  },
  {
    id: 'SJ-004',
    productCode: 'SJ-004',
    name: 'Bilateral Symmetric Shapes Board (இருபுடைச்சமச்சீரான வடிவங்கள்)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-02.jpg',
    featured: true,
    bestSeller: true,
    newArrival: true,
    description: 'Handcrafted wooden learning board with Tamil heading "இருபுடைச்சமச்சீரான வடிவங்கள்" showcasing bilateral (line) symmetry in 2D shapes (kite, arrow, notched polygon) with dashed axis markers and fixable pegs.',
    modelCode: 'SJ-GEO-02',
    targetLevel: 'Primary & Secondary Geometry (Grades 6 - 9)',
    features: ['Solid wood base', 'Tamil heading engraving', 'Dashed axis lines & center mounting pegs'],
    learningPurpose: 'Teaches line symmetry and congruent shape bisecting.'
  },
  {
    id: 'SJ-005',
    productCode: 'SJ-005',
    name: 'Quadrilaterals Geometry Board (நாற்பக்கல்கள்)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-03.jpg',
    featured: false,
    bestSeller: false,
    newArrival: true,
    description: 'Interactive wooden teaching board displaying 5 types of quadrilaterals with Tamil labels: Square (சதுரம்), Rectangle (செவ்வகம்), Parallelogram (இணைகரம்), Rhombus (சாய்சதுரம்), and Trapezium (சரிவகம்).',
    modelCode: 'SJ-GEO-03',
    targetLevel: 'Grades 6 - 11 Geometry & Mensuration',
    features: ['5 Distinct wooden shape cutouts', 'Tamil shape terminology', 'Mounting pegs for tactile exploration'],
    learningPurpose: 'Helps students compare sides, parallel pairs, and internal angle rules across all quadrilaterals.'
  },
  {
    id: 'SJ-006',
    productCode: 'SJ-006',
    name: 'Sets & Venn Diagrams Board (தொடைகள்)',
    category: 'Educational Mathematics Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-04.jpg',
    featured: false,
    bestSeller: false,
    newArrival: true,
    description: 'Tactile wooden teaching aid for Set Theory with Tamil heading "தொடைகள்". Features 3 intersecting circles (Sets A, B, C), arrow pointer to intersection A ∩ B ∩ C, and removable color-coded set pieces.',
    modelCode: 'SJ-MATH-01',
    targetLevel: 'Grades 8 - 11 Mathematics (Sets & Logic)',
    features: ['3 Intersecting colored set rings', 'Arrow pointer to A ∩ B ∩ C', 'Removable pieces'],
    learningPurpose: 'Visualizes set operations, unions, intersections, and complements.'
  },
  {
    id: 'SJ-007',
    productCode: 'SJ-007',
    name: 'Parallel Lines & Transversal Angles Board (சமாந்தர கோடுகள்)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-05.jpg',
    featured: false,
    bestSeller: false,
    newArrival: true,
    description: 'Handcrafted wooden board demonstrating parallel line properties cut by a transversal line. Features Tamil heading "சமாந்தர கோடுகள்" and color-coded angle sectors showing corresponding, alternate, and interior angles.',
    modelCode: 'SJ-GEO-04',
    targetLevel: 'Grades 7 - 11 Angles & Parallel Lines Geometry',
    features: ['Parallel line arrows engraving', 'Transversal line', 'Color-coded angle sectors'],
    learningPurpose: 'Demonstrates corresponding angles, alternate angles, and co-interior angle theorems.'
  },
  {
    id: 'SJ-008',
    productCode: 'SJ-008',
    name: 'Radial Symmetric Shapes Board (ஆரைச்சமச்சீரான வடிவங்கள்)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-06.jpg',
    featured: true,
    bestSeller: true,
    newArrival: true,
    description: 'Handcrafted wooden teaching board with Tamil engraving "ஆரைச்சமச்சீரான வடிவங்கள்" showcasing radial & rotational symmetry in 2D shapes (circle, 4-point cross, and 6-point hexagon) with dashed axis markers and center pivot pegs.',
    modelCode: 'SJ-GEO-05',
    targetLevel: 'Grades 6 - 11 Geometry & Symmetry',
    features: ['Solid wood board with laser engraving', '3 Radial symmetric shape cutouts (Circle, Cross, Hexagon)', 'Dashed radial axis lines & center mounting pegs'],
    learningPurpose: 'Teaches radial symmetry, order of rotational symmetry, and multiple axes of symmetry.'
  },
  {
    id: 'SJ-009',
    productCode: 'SJ-009',
    name: 'Regular Pentagon Geometry Board (ஒழுங்கான ஐங்கோணி)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-07.jpg',
    featured: true,
    bestSeller: true,
    newArrival: true,
    description: 'Wooden polygon learning board with Tamil heading "ஒழுங்கான ஐங்கோணி" demonstrating regular pentagon properties, equal side length markers (||), and 5 color-coded corner sector pieces showing 108° interior angles.',
    modelCode: 'SJ-GEO-06',
    targetLevel: 'Grades 6 - 11 Geometry & Polygon Theorems',
    features: ['Solid wood base with Tamil title engraving', '5 Color-coded corner sectors (Red, Blue, Yellow, Green, Grey)', 'Equal side markers (||) and corner pegs'],
    learningPurpose: 'Teaches regular pentagon properties and interior angle sum calculation: (5-2) × 180° / 5 = 108°.'
  },
  {
    id: 'SJ-010',
    productCode: 'SJ-010',
    name: 'Angles in Circle Segment Board (வட்டத்துண்டக் கோணங்கள்)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-08.jpg',
    featured: false,
    bestSeller: false,
    newArrival: true,
    description: 'Circle geometry theorem teaching board with Tamil engraving "வட்டத்துண்டக் கோணங்கள்". Displays inscribed angles in the same segment of a circle subtended by a common arc with 5 colored angle sector pegs.',
    modelCode: 'SJ-GEO-07',
    targetLevel: 'G.C.E. O/L & Secondary Circle Geometry Theorems',
    features: ['Precision laser-engraved circle theorem grid', '5 Color-coded angle sector pegs', 'Solid wooden base board'],
    learningPurpose: 'Demonstrates Circle Theorem: "Angles subtended by the same arc in the same segment of a circle are equal."'
  },
  {
    id: 'SJ-011',
    productCode: 'SJ-011',
    name: 'Exterior Angles of a Quadrilateral Board (நாற்பக்கலின் புறக்கோணங்கள்)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-09.jpg',
    featured: false,
    bestSeller: false,
    newArrival: true,
    description: 'Handcrafted wooden geometry board with Tamil title "நாற்பக்கலின் புறக்கோணங்கள்". Demonstrates quadrilateral side extensions and 4 colored exterior angle sectors on pegs showing that exterior angles sum to 360°.',
    modelCode: 'SJ-GEO-08',
    targetLevel: 'Grades 6 - 11 Polygon Angle Theorems',
    features: ['Laser-engraved quadrilateral extension lines', '4 Color-coded exterior angle sector pieces (Blue, Green, Red, Yellow)', 'Mounting pegs for tactile learning'],
    learningPurpose: 'Proves the theorem that the sum of exterior angles of any convex polygon/quadrilateral is 360°.'
  },
  {
    id: 'SJ-012',
    productCode: 'SJ-012',
    name: 'Triangle Congruence AAS Theorem Board (முக்கோணியின் ஒருங்கிசைவு - கோ.கோ.ப)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-10.jpg',
    featured: true,
    bestSeller: false,
    newArrival: true,
    description: 'Handcrafted wooden geometry board with Tamil laser engraving "முக்கோணியின் ஒருங்கிசைவு (கோ.கோ.ப)". Features 2 congruent triangular cutouts (Blue & Green) with matching angle arcs and equal side length markers (|) demonstrating the Angle-Angle-Side (AAS) congruency rule.',
    modelCode: 'SJ-GEO-09',
    targetLevel: 'Grades 7 - 11 Geometry & Congruent Triangle Theorems',
    features: ['2 Congruent Triangular Cutouts (Blue & Green)', 'Tamil laser-engraved AAS theorem heading (கோ.கோ.ப)', 'Matching side markers (|) & angle arcs with mounting pegs'],
    learningPurpose: 'Demonstrates triangle congruency rule: "Two triangles are congruent if two angles and a non-included side of one triangle are equal to the corresponding parts of the other (AAS)."'
  },
  {
    id: 'SJ-013',
    productCode: 'SJ-013',
    name: 'Circle Sector Geometry Board (ஆரைச்சிறை)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-11.jpg',
    featured: true,
    bestSeller: true,
    newArrival: true,
    description: 'Tactile wooden geometry learning board with Tamil heading "ஆரைச்சிறை". Displays a full circle (Blue) with a removable sector piece (Yellow) subtending a central angle θ for calculating sector area and arc length.',
    modelCode: 'SJ-GEO-10',
    targetLevel: 'Grades 8 - 11 Mensuration & Circle Geometry',
    features: ['Precision wooden base board with Tamil title engraving', 'Removable yellow sector cutout & blue circle base', 'Center mounting peg for arc & central angle exploration'],
    learningPurpose: 'Teaches sector area formula (θ/360° × πr²) and arc length calculation (θ/360° × 2πr).'
  },
  {
    id: 'SJ-014',
    productCode: 'SJ-014',
    name: 'Parallelogram Diagonals & Triangles Board (இணைகரம்)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-12.jpg',
    featured: false,
    bestSeller: true,
    newArrival: true,
    description: 'Interactive wooden geometry board with Tamil title "இணைகரம்". Features a parallelogram split by intersecting diagonals into 4 colored triangular segments (Red, Yellow, Green, Blue) showcasing bisecting diagonals and area properties.',
    modelCode: 'SJ-GEO-11',
    targetLevel: 'Grades 6 - 11 Quadrilateral Geometry',
    features: ['Laser-engraved Tamil heading "இணைகரம்"', '4 Color-coded triangular puzzle cutouts (Red, Yellow, Green, Blue)', 'Center diagonal intersection pegs'],
    learningPurpose: 'Proves that the diagonals of a parallelogram bisect each other and divide the parallelogram into 4 triangles of equal area.'
  },
  {
    id: 'SJ-015',
    productCode: 'SJ-015',
    name: 'Straight Line Supplementary Angles Board (நேர் கோணம் = இரு மிகை நிரப்பு கோணங்கள்)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-13.jpg',
    featured: false,
    bestSeller: false,
    newArrival: true,
    description: 'Handcrafted wooden angle theorem board with Tamil laser engraving "நேர் கோணம் = இரு மிகை நிரப்பு கோணங்களின் கூட்டுத்தொகை". Shows a straight line (180°) split by a ray into 2 adjacent supplementary angle sectors (Red & Blue).',
    modelCode: 'SJ-GEO-12',
    targetLevel: 'Grades 6 - 11 Angles & Line Theorems',
    features: ['Laser-engraved Tamil theorem rule header', '2 Color-coded adjacent angle sectors (Red & Blue)', 'Mounting pegs for tactile angle measurement'],
    learningPurpose: 'Visualizes the theorem that adjacent angles on a straight line add up to 180° (supplementary angles).'
  },
  {
    id: 'SJ-016',
    productCode: 'SJ-016',
    name: 'Sum of Interior Angles of a Pentagon Board (ஐங்கோணியின் அகக்கோணங்களின் கூட்டுத்தொகை)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-14.jpg',
    featured: true,
    bestSeller: false,
    newArrival: true,
    description: 'Handcrafted wooden geometry board with Tamil title "ஐங்கோணியின் அகக்கோணங்களின் கூட்டுத்தொகை" and formula "180° × 3 = 540°". Shows a pentagon divided into 3 internal triangles (Red, Blue, Green) demonstrating that pentagon interior angles sum to 540°.',
    modelCode: 'SJ-GEO-13',
    targetLevel: 'Grades 6 - 11 Polygon Theorems',
    features: ['Laser-engraved Tamil formula header (180° × 3 = 540°)', '3 Color-coded triangular interior segments (Red, Blue, Green)', 'Center mounting pegs for hands-on polygon dissection'],
    learningPurpose: 'Demonstrates the polygon interior angle sum formula: (n-2) × 180° = (5-2) × 180° = 540°.'
  },
  {
    id: 'SJ-017',
    productCode: 'SJ-017',
    name: 'Sum of Interior Angles of a Hexagon Board (அறுகோணியின் அகக் கோணங்களின் கூட்டுத்தொகை)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-15.jpg',
    featured: true,
    bestSeller: true,
    newArrival: true,
    description: 'Tactile wooden geometry learning board with Tamil laser engraving "அறுகோணியின் அகக் கோணங்களின் கூட்டுத்தொகை" and formula "180° × 4 = 720°". Displays a hexagon partitioned into 4 triangles (Green, Blue, Yellow, Red) proving hexagon interior angle sum equal to 720°.',
    modelCode: 'SJ-GEO-14',
    targetLevel: 'Grades 6 - 11 Polygon Theorems',
    features: ['Laser-engraved Tamil title & 180° × 4 = 720° formula', '4 Color-coded interior triangular cutouts (Green, Blue, Yellow, Red)', 'Mounting pegs for interactive vertex triangulation'],
    learningPurpose: 'Proves polygon interior angle theorem for n=6: (6-2) × 180° = 4 × 180° = 720°.'
  },
  {
    id: 'SJ-018',
    productCode: 'SJ-018',
    name: 'Similar Triangles Geometry Board (இயல்பொத்த முக்கோணி)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-16.jpg',
    featured: false,
    bestSeller: true,
    newArrival: true,
    description: 'Interactive wooden geometry board with Tamil title "இயல்பொத்த முக்கோணி". Features a main triangle with a line parallel to the base cut by arrows, creating a smaller similar triangle inside with 4 colored angle indicators (Yellow, Blue, Green, Red).',
    modelCode: 'SJ-GEO-15',
    targetLevel: 'Grades 8 - 11 Geometry & Similar Triangles',
    features: ['Laser-engraved Tamil heading "இயல்பொத்த முக்கோணி"', 'Parallel base line arrows & similar triangle cutouts', '4 Color-coded angle sector pegs (Yellow, Blue, Green, Red)'],
    learningPurpose: 'Demonstrates Midpoint & Thales Theorem: "A line parallel to one side of a triangle divides the other two sides proportionally and creates similar triangles with equal corresponding angles."'
  },
  {
    id: 'SJ-019',
    productCode: 'SJ-019',
    name: 'Classification of Triangles Board (கோணத்தின் அடிப்படையில் முக்கோணிகள்)',
    category: 'Educational Geometry Boards',
    price: 1600,
    priceFormatted: 'LKR 1,600',
    stockStatus: 'In Stock',
    image: '/images/Product-17.jpg',
    featured: false,
    bestSeller: false,
    newArrival: true,
    description: 'Comprehensive wooden geometry teaching kit with Tamil title "கோணத்தின் அடிப்படையில் முக்கோணிகள்". Features 3 distinct triangle models with Tamil labels: Acute Triangle (கூர்க் கோண முக்கோணி), Right-angled Triangle (செங்கோண முக்கோணி), and Obtuse Triangle (விரி கோண முக்கோணி).',
    modelCode: 'SJ-GEO-16',
    targetLevel: 'Grades 6 - 11 Triangle Classification',
    features: ['3 Distinct wooden triangle shape cutouts (Yellow, Blue, Green)', 'Tamil labels: கூர்க் கோண, செங்கோண, விரி கோண முக்கோணி', 'Right angle symbol (90°) & arc indicator pegs'],
    learningPurpose: 'Teaches classification of triangles based on interior angle measurements (acute < 90°, right = 90°, obtuse > 90°).'
  }
];

export const INITIAL_BANNERS: Banner[] = [
  {
    id: 'banner-01',
    title: 'Maths Made Fun & Easy! Hands-On Learning Tool',
    image: '/images/Advertisement-1.jpg',
    subtitle: 'Sets & Logic Wooden Kit Campaign',
    tag: 'Featured Campaign',
    contactNumber: '078 9095038',
    description: 'Specialized wooden Venn diagram kit designed to improve understanding of set operations, union (A ∪ B), intersection (A ∩ B ∩ C), and logic operations.'
  }
];

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'anc-01',
    title: 'Chemistry Class 2027 A/L Batch - Organic Chemistry',
    date: 'May 8, 2026',
    image: '/images/Announcement-01.jpg',
    shortDesc: 'New Organic Chemistry batch starting May 8th. Conducted by K. Shatheeparaj (B.Sc, Dip in Eng & IT). Venue: SJ Institution.',
    published: true,
    order: 1
  },
  {
    id: 'anc-02',
    title: 'Chemistry Class 2028 A/L Batch (Theory + Revision)',
    date: 'March 1, 2026',
    image: '/images/Announcement-02.jpg',
    shortDesc: 'Starting March 1st at 5:00 PM in Periya Kallar. Full syllabus coverage, past paper discussions & model exams.',
    published: true,
    order: 2
  },
  {
    id: 'anc-03',
    title: 'Institutional Class Time Table (Grades 6 - 11)',
    date: 'Academic Year 2026',
    image: '/images/Announcement-03.jpg',
    shortDesc: 'Official schedule for Grades 6, 7, 8, 9, 10, and 11 Mathematics and Science classes with Sathees Sir.',
    published: true,
    order: 3
  },
  {
    id: 'anc-04',
    title: '2027 A/L Chemistry Orientation - Free Admission',
    date: 'April 2, 2026',
    image: '/images/Announcement-04.jpg',
    shortDesc: 'Free admission orientation session starting April 02 at 7:00 PM at SJ Science & Maths Institution, Periya Kallar - 01.',
    published: true,
    order: 4
  }
];

export const DEFAULT_ADMIN_CONFIG: AdminConfig = {
  username: 'admin',
  email: 'admin@sjinstitution.lk',
  password: 'admin123'
};

const PRODUCTS_KEY = 'sj_firestore_products_v7';
const BANNERS_KEY = 'sj_firestore_banners_v4';
const ANNOUNCEMENTS_KEY = 'sj_firestore_announcements_v4';
const ADMIN_CONFIG_KEY = 'sj_admin_config';
const ADMIN_SESSION_KEY = 'sj_admin_session';



function safeSetLocalStorage(key: string, data: any): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.warn(`localStorage quota exceeded for key "${key}". Skipping local cache write.`);
  }
}

export function sortProducts(products: Product[]): Product[] {
  return [...products].sort((a, b) => {
    const hasOrderIndexA = typeof a.orderIndex === 'number' && !isNaN(a.orderIndex);
    const hasOrderIndexB = typeof b.orderIndex === 'number' && !isNaN(b.orderIndex);

    const valA = hasOrderIndexA
      ? a.orderIndex!
      : (typeof a.order === 'number' && a.order > 0 ? a.order :
         typeof a.productNumber === 'number' && a.productNumber > 0 ? a.productNumber :
         parseInt((a.productCode || '').replace(/\D/g, ''), 10) || 0);

    const valB = hasOrderIndexB
      ? b.orderIndex!
      : (typeof b.order === 'number' && b.order > 0 ? b.order :
         typeof b.productNumber === 'number' && b.productNumber > 0 ? b.productNumber :
         parseInt((b.productCode || '').replace(/\D/g, ''), 10) || 0);

    if (valA !== valB) {
      return valA - valB;
    }
    if (hasOrderIndexA !== hasOrderIndexB) {
      return hasOrderIndexA ? -1 : 1;
    }
    return (a.name || '').localeCompare(b.name || '');
  });
}

export function getStoredProducts(): Product[] {
  if (typeof window === 'undefined') return INITIAL_PRODUCTS;
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (!raw) return INITIAL_PRODUCTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return INITIAL_PRODUCTS;
    const validList = parsed.filter((p): p is Product => Boolean(p && typeof p === 'object' && (p.id || p.productCode)));
    return validList.length > 0 ? sortProducts(validList) : INITIAL_PRODUCTS;
  } catch (e) {
    return INITIAL_PRODUCTS;
  }
}

export function saveProducts(products: Product[]): void {
  safeSetLocalStorage(PRODUCTS_KEY, products);
}

export const ADMIN_EMAIL = 'SJscienceandmathsinstitution@gmail.com';

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase();
}

export function formatAuthErrorMessage(error: any): string {
  if (!error) return 'An unexpected authentication error occurred.';
  const code = error.code || '';
  const message = error.message || '';

  if (code === 'auth/operation-not-allowed') {
    return 'Email/Password sign-in is disabled in Firebase Console. Please enable Email/Password under Firebase Console > Authentication > Sign-in method.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid email or password. Please verify your credentials and try again.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Access to this account has been temporarily disabled due to multiple failed login attempts. You can restore it by resetting your password or trying again later.';
  }
  if (code === 'auth/user-disabled') {
    return 'This administrator account has been disabled.';
  }
  if (code === 'auth/weak-password') {
    return 'Password must be at least 6 characters long.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'This email address is already in use.';
  }

  return message || 'Authentication failed. Please check your details.';
}

export async function loginAdminUser(email: string, pass: string): Promise<User> {
  if (!auth) {
    throw new Error('Firebase Auth instance is not initialized.');
  }
  const cleanEmail = email.trim();
  if (!cleanEmail) {
    throw new Error('Please enter your admin email address.');
  }
  if (!pass) {
    throw new Error('Please enter your password.');
  }

  let user: User | null = null;
  try {
    const credential = await signInWithEmailAndPassword(auth, cleanEmail, pass);
    user = credential.user;
  } catch (error: any) {
    if (
      (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') &&
      cleanEmail.includes('@')
    ) {
      try {
        const newCredential = await createUserWithEmailAndPassword(auth, cleanEmail, pass);
        user = newCredential.user;
      } catch (createErr: any) {
        throw new Error(formatAuthErrorMessage(createErr));
      }
    } else {
      throw new Error(formatAuthErrorMessage(error));
    }
  }

  if (!user || !isAdminEmail(user.email)) {
    await signOut(auth);
    throw new Error('Unauthorized Access: Only SJscienceandmathsinstitution@gmail.com is authorized for Admin Panel access.');
  }

  return user;
}

export async function logoutAdminUser(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export async function changeAdminPassword(currentPass: string, newPass: string): Promise<void> {
  if (!auth || !auth.currentUser) {
    throw new Error('No authenticated admin session found. Please log in.');
  }
  const user = auth.currentUser;
  if (!user.email || !isAdminEmail(user.email)) {
    await signOut(auth);
    throw new Error('Unauthorized Access: You must be logged in as SJscienceandmathsinstitution@gmail.com.');
  }

  // 1. Re-authenticate
  const credential = EmailAuthProvider.credential(user.email, currentPass);
  try {
    await reauthenticateWithCredential(user, credential);
  } catch (err: any) {
    await signOut(auth);
    throw new Error('Re-authentication failed: Current password is incorrect. You have been logged out.');
  }

  // 2. Update password via Firebase Auth
  try {
    await updatePassword(user, newPass);
  } catch (updateErr: any) {
    throw new Error(formatAuthErrorMessage(updateErr));
  }
}

export async function sendAdminPasswordResetEmail(email: string): Promise<void> {
  if (!auth) {
    throw new Error('Firebase Auth instance is not initialized.');
  }
  const cleanEmail = email.trim();
  if (!cleanEmail) {
    throw new Error('Please enter your admin email address.');
  }
  if (!isAdminEmail(cleanEmail)) {
    throw new Error('Unauthorized Access: Password reset is only available for SJscienceandmathsinstitution@gmail.com.');
  }
  try {
    await sendPasswordResetEmail(auth, cleanEmail);
  } catch (err: any) {
    throw new Error(formatAuthErrorMessage(err));
  }
}

export function subscribeAuthState(callback: (user: User | null) => void): () => void {
  if (!auth) return () => {};
  return onAuthStateChanged(auth, (user) => {
    if (user && !isAdminEmail(user.email)) {
      signOut(auth).catch(() => {});
      callback(null);
    } else {
      callback(user);
    }
  });
}

export async function saveProductToFirestore(product: Product): Promise<void> {
  if (!db) {
    throw new Error('Firestore DB instance is not initialized.');
  }
  if (!auth || !auth.currentUser || !isAdminEmail(auth.currentUser.email)) {
    throw new Error('Unauthorized Access: You must be logged in as SJscienceandmathsinstitution@gmail.com to save products.');
  }
  const docId = product.id || product.productCode;
  await setDoc(doc(db, 'products', docId), product, { merge: true });
}

export async function deleteProductFromFirestore(productCodeOrId: string): Promise<void> {
  if (!db) {
    throw new Error('Firestore DB instance is not initialized.');
  }
  if (!auth || !auth.currentUser || !isAdminEmail(auth.currentUser.email)) {
    throw new Error('Unauthorized Access: You must be logged in as SJscienceandmathsinstitution@gmail.com to delete products.');
  }
  await deleteDoc(doc(db, 'products', productCodeOrId));
}

export function getStoredAnnouncements(): Announcement[] {
  if (typeof window === 'undefined') return INITIAL_ANNOUNCEMENTS;
  try {
    const raw = localStorage.getItem(ANNOUNCEMENTS_KEY);
    if (!raw) {
      safeSetLocalStorage(ANNOUNCEMENTS_KEY, INITIAL_ANNOUNCEMENTS);
      return INITIAL_ANNOUNCEMENTS;
    }
    const list: Announcement[] = JSON.parse(raw);
    return list.sort((a, b) => (a.order || 0) - (b.order || 0));
  } catch (e) {
    return INITIAL_ANNOUNCEMENTS;
  }
}

export function saveAnnouncements(announcements: Announcement[]): void {
  safeSetLocalStorage(ANNOUNCEMENTS_KEY, announcements);
}

export async function saveAnnouncementToFirestore(announcement: Announcement): Promise<void> {
  if (!db) {
    throw new Error('Firestore DB instance is not initialized.');
  }
  if (!auth || !auth.currentUser || !isAdminEmail(auth.currentUser.email)) {
    throw new Error('Unauthorized Access: You must be logged in as SJscienceandmathsinstitution@gmail.com to save announcements.');
  }
  await setDoc(doc(db, 'announcements', announcement.id), announcement, { merge: true });
}

export async function deleteAnnouncementFromFirestore(id: string): Promise<void> {
  if (!db) {
    throw new Error('Firestore DB instance is not initialized.');
  }
  if (!auth || !auth.currentUser || !isAdminEmail(auth.currentUser.email)) {
    throw new Error('Unauthorized Access: You must be logged in as SJscienceandmathsinstitution@gmail.com to delete announcements.');
  }
  await deleteDoc(doc(db, 'announcements', id));
}

export function validateProduct(product: Partial<Product>): string | null {
  if (!product.name || !product.name.trim()) return 'Product Name is required.';
  if (!product.category || !product.category.trim()) return 'Category is required.';
  if (product.price === undefined || product.price === null || isNaN(Number(product.price)) || Number(product.price) <= 0) {
    return 'Valid positive price in LKR is required.';
  }
  if (!product.description || !product.description.trim()) return 'Description is required.';
  return null;
}

export function validateAnnouncement(announcement: Partial<Announcement>): string | null {
  if (!announcement.title || !announcement.title.trim()) return 'Announcement Title is required.';
  if (!announcement.date || !announcement.date.trim()) return 'Date is required.';
  if (!announcement.shortDesc || !announcement.shortDesc.trim()) return 'Short Description is required.';
  return null;
}

export function generateProductCode(products: Product[]): string {
  const nextNum = getNextProductOrder(products);
  return `SJ-${String(nextNum).padStart(3, '0')}`;
}

export function getNextProductOrder(products: Product[]): number {
  if (!products || products.length === 0) return 1;
  const max = Math.max(
    0,
    ...products.map(p => {
      if (typeof p.order === 'number' && !isNaN(p.order) && p.order > 0) return p.order;
      if (typeof p.productNumber === 'number' && !isNaN(p.productNumber) && p.productNumber > 0) return p.productNumber;
      const digits = (p.productCode || '').replace(/\D/g, '');
      return digits ? parseInt(digits, 10) : 0;
    })
  );
  return max + 1;
}



export function getStoredBanners(): Banner[] {
  if (typeof window === 'undefined') return INITIAL_BANNERS;
  try {
    const raw = localStorage.getItem(BANNERS_KEY);
    if (!raw) {
      safeSetLocalStorage(BANNERS_KEY, INITIAL_BANNERS);
      return INITIAL_BANNERS;
    }
    return JSON.parse(raw);
  } catch (e) {
    return INITIAL_BANNERS;
  }
}

export function saveBanners(banners: Banner[]): void {
  safeSetLocalStorage(BANNERS_KEY, banners);
}

export function getAdminConfig(): AdminConfig {
  if (typeof window === 'undefined') return DEFAULT_ADMIN_CONFIG;
  try {
    const raw = localStorage.getItem(ADMIN_CONFIG_KEY);
    if (!raw) {
      safeSetLocalStorage(ADMIN_CONFIG_KEY, DEFAULT_ADMIN_CONFIG);
      return DEFAULT_ADMIN_CONFIG;
    }
    return JSON.parse(raw);
  } catch (e) {
    return DEFAULT_ADMIN_CONFIG;
  }
}

export function saveAdminConfig(config: AdminConfig): void {
  safeSetLocalStorage(ADMIN_CONFIG_KEY, config);
  if (db) {
    try {
      setDoc(doc(db, 'settings', 'admin'), config, { merge: true });
    } catch (e) {
      console.warn('Error saving admin config to Firestore:', e);
    }
  }
}

export function isAdminLoggedIn(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  } catch (e) {
    return false;
  }
}

export function setAdminSession(loggedIn: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (loggedIn) {
      localStorage.setItem(ADMIN_SESSION_KEY, 'true');
    } else {
      localStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch (e) {}
}

// --- FIRESTORE REAL-TIME SUBSCRIPTION HELPERS ---
export function subscribeFirestoreProducts(callback: (products: Product[]) => void): () => void {
  if (!db) return () => {};
  return onSnapshot(collection(db, 'products'), (snapshot) => {
    if (snapshot.empty) {
      INITIAL_PRODUCTS.forEach(prod => {
        saveProductToFirestore(prod);
      });
      safeSetLocalStorage(PRODUCTS_KEY, INITIAL_PRODUCTS);
      callback(INITIAL_PRODUCTS);
    } else {
      const list: Product[] = [];
      snapshot.forEach(docSnap => {
        const rawData = docSnap.data() as Partial<Product>;
        const pCode = rawData.productCode || docSnap.id;
        const numPrice = Number(rawData.price) || 0;
        const derivedOrder = typeof rawData.order === 'number' ? rawData.order :
                             typeof rawData.productNumber === 'number' ? rawData.productNumber :
                             parseInt((pCode || '').replace(/\D/g, ''), 10) || 0;

        const prod: Product = {
          id: docSnap.id,
          productCode: pCode,
          name: rawData.name || 'Untitled Product',
          category: rawData.category || 'General',
          price: numPrice,
          priceFormatted: rawData.priceFormatted || (numPrice > 0 ? `LKR ${numPrice.toLocaleString()}` : 'LKR 0'),
          stockStatus: rawData.stockStatus || 'In Stock',
          image: rawData.image || '/images/Product-01.jpg',
          featured: !!rawData.featured,
          bestSeller: !!rawData.bestSeller,
          newArrival: !!rawData.newArrival,
          description: rawData.description || '',
          modelCode: rawData.modelCode || '',
          targetLevel: rawData.targetLevel || '',
          features: Array.isArray(rawData.features) ? rawData.features : [],
          learningPurpose: rawData.learningPurpose || '',
          orderIndex: rawData.orderIndex !== undefined && rawData.orderIndex !== null && !isNaN(Number(rawData.orderIndex)) ? Number(rawData.orderIndex) : undefined,
        };
        list.push(prod);
      });

      // Deduplicate by productCode or id
      const map = new Map<string, Product>();
      list.forEach(p => {
        const key = p.productCode || p.id;
        if (key) map.set(key, p);
      });
      const cleaned = sortProducts(Array.from(map.values()));

      safeSetLocalStorage(PRODUCTS_KEY, cleaned);
      callback(cleaned);
    }
  }, (err) => {
    console.warn('Firestore Products Subscribe Error:', err);
  });
}

export function subscribeFirestoreAnnouncements(callback: (announcements: Announcement[]) => void): () => void {
  if (!db) return () => {};
  return onSnapshot(collection(db, 'announcements'), (snapshot) => {
    if (snapshot.empty) {
      INITIAL_ANNOUNCEMENTS.forEach(anc => {
        saveAnnouncementToFirestore(anc);
      });
      callback(INITIAL_ANNOUNCEMENTS);
    } else {
      const list: Announcement[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data() as Announcement);
      });
      list.sort((a, b) => (a.order || 0) - (b.order || 0));
      safeSetLocalStorage(ANNOUNCEMENTS_KEY, list);
      callback(list);
    }
  }, (err) => {
    console.warn('Firestore Announcements Subscribe Error:', err);
  });
}

export function subscribeFirestoreBanners(callback: (banners: Banner[]) => void): () => void {
  if (!db) return () => {};
  return onSnapshot(collection(db, 'banners'), (snapshot) => {
    if (snapshot.empty) {
      INITIAL_BANNERS.forEach(b => {
        if (db) setDoc(doc(db, 'banners', b.id), b);
      });
      callback(INITIAL_BANNERS);
    } else {
      const list: Banner[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data() as Banner);
      });
      safeSetLocalStorage(BANNERS_KEY, list);
      callback(list);
    }
  }, (err) => {
    console.warn('Firestore Banners Subscribe Error:', err);
  });
}

export function subscribeFirestoreAdminConfig(callback: (config: AdminConfig) => void): () => void {
  if (!db) return () => {};
  return onSnapshot(doc(db, 'settings', 'admin'), (docSnap) => {
    if (docSnap.exists()) {
      const data = docSnap.data() as AdminConfig;
      localStorage.setItem(ADMIN_CONFIG_KEY, JSON.stringify(data));
      callback(data);
    } else {
      saveAdminConfig(DEFAULT_ADMIN_CONFIG);
      callback(DEFAULT_ADMIN_CONFIG);
    }
  }, (err) => {
    console.warn('Firestore Admin Config Subscribe Error:', err);
  });
}

export function getWhatsAppOrderUrl(productCode: string, products: Product[]): string {
  const p = products.find(prod => prod.productCode === productCode || prod.id === productCode);
  if (!p) return '#';

  const message = `Hello SJ Science & Maths Institution,

I would like to order:

Product: ${p.name}
Code: ${p.productCode}
Price: LKR ${p.price}`;

  return `https://wa.me/94789095038?text=${encodeURIComponent(message)}`;
}
