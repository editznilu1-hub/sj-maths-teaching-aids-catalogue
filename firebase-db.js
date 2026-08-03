/* ==========================================================================
   SJ SCIENCE & MATHS INSTITUTION - FIRESTORE DB & SECURE ADMIN AUTH STORE
   ========================================================================== */

// 1. Initial Products Dataset (7 Uploaded Teaching Aids)
const FIRESTORE_INITIAL_PRODUCTS = [
  {
    id: 'SJ-001',
    productCode: 'SJ-001',
    name: 'LED Linear Function Graph Board',
    category: 'Graph Boards',
    price: 5000,
    priceFormatted: 'LKR 5,000',
    stockStatus: 'In Stock',
    image: 'images/Graph-Board-1.jpg',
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
    image: 'images/Graph-Board-2.jpg',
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
    image: 'images/Product-01.jpg',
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
    image: 'images/Product-02.jpg',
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
    image: 'images/Product-03.jpg',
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
    image: 'images/Product-04.jpg',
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
    image: 'images/Product-05.jpg',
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
    image: 'images/Product-06.jpg',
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
    image: 'images/Product-07.jpg',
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
    image: 'images/Product-08.jpg',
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
    image: 'images/Product-09.jpg',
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
    image: 'images/Product-10.jpg',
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
    image: 'images/Product-11.jpg',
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
    image: 'images/Product-12.jpg',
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
    image: 'images/Product-13.jpg',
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
    image: 'images/Product-14.jpg',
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
    image: 'images/Product-15.jpg',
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
    image: 'images/Product-16.jpg',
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
    image: 'images/Product-17.jpg',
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

// 2. Initial Advertisements Dataset
const FIRESTORE_INITIAL_BANNERS = [
  {
    id: 'banner-01',
    title: 'Maths Made Fun & Easy! Hands-On Learning Tool',
    image: 'images/Advertisement-1.jpg',
    subtitle: 'Sets & Logic Wooden Kit Campaign',
    tag: 'Featured Campaign',
    contactNumber: '078 9095038',
    description: 'Specialized wooden Venn diagram kit designed to improve understanding of set operations, union (A ∪ B), intersection (A ∩ B ∩ C), and logic operations.'
  }
];

// 3. Initial Institutional Announcements Dataset
const FIRESTORE_INITIAL_ANNOUNCEMENTS = [
  {
    id: 'anc-01',
    title: 'Chemistry Class 2027 A/L Batch - Organic Chemistry',
    date: 'May 8, 2026',
    image: 'images/Announcement-01.jpg',
    shortDesc: 'New Organic Chemistry batch starting May 8th. Conducted by K. Shatheeparaj (B.Sc, Dip in Eng & IT). Venue: SJ Institution.',
    published: true,
    order: 1
  },
  {
    id: 'anc-02',
    title: 'Chemistry Class 2028 A/L Batch (Theory + Revision)',
    date: 'March 1, 2026',
    image: 'images/Announcement-02.jpg',
    shortDesc: 'Starting March 1st at 5:00 PM in Periya Kallar. Full syllabus coverage, past paper discussions & model exams.',
    published: true,
    order: 2
  },
  {
    id: 'anc-03',
    title: 'Institutional Class Time Table (Grades 6 - 11)',
    date: 'Academic Year 2026',
    image: 'images/Announcement-03.jpg',
    shortDesc: 'Official schedule for Grades 6, 7, 8, 9, 10, and 11 Mathematics and Science classes with Sathees Sir.',
    published: true,
    order: 3
  },
  {
    id: 'anc-04',
    title: '2027 A/L Chemistry Orientation - Free Admission',
    date: 'April 2, 2026',
    image: 'images/Announcement-04.jpg',
    shortDesc: 'Free admission orientation session starting April 02 at 7:00 PM at SJ Science & Maths Institution, Periya Kallar - 01.',
    published: true,
    order: 4
  }
];

// 4. Admin Credentials & Authentication Store
const DEFAULT_ADMIN_CONFIG = {
  username: 'admin',
  email: 'admin@sjinstitution.lk',
  password: 'admin123'
};

// --- FIREBASE FIRESTORE LIVE DATABASE INTEGRATION ---
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyDbbMwBuGSHe9zcch7sO_i9WkxGeHyIYsM",
  authDomain: "sj-product-store.firebaseapp.com",
  projectId: "sj-product-store",
  storageBucket: "sj-product-store.firebasestorage.app",
  messagingSenderId: "713266425965",
  appId: "1:713266425965:web:8a8a057b95a84d26eecf64",
  measurementId: "G-78QW3XCQY3"
};

let firestoreInstance = null;
if (typeof firebase !== 'undefined') {
  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
    firestoreInstance = firebase.firestore();
  } catch (err) {
    console.warn("Firestore Init Warning:", err);
  }
}

class FirestoreProductStore {
  constructor() {
    this.productsKey = 'sj_firestore_products_v7';
    this.bannersKey = 'sj_firestore_banners_v4';
    this.announcementsKey = 'sj_firestore_announcements_v4';
    this.adminConfigKey = 'sj_admin_config';
    this.adminSessionKey = 'sj_admin_session';
    this.db = firestoreInstance;

    this.initDatabase();
    this.initFirestoreSync();
  }

  initDatabase() {
    if (!localStorage.getItem(this.productsKey)) {
      localStorage.setItem(this.productsKey, JSON.stringify(FIRESTORE_INITIAL_PRODUCTS));
    }
    if (!localStorage.getItem(this.bannersKey)) {
      localStorage.setItem(this.bannersKey, JSON.stringify(FIRESTORE_INITIAL_BANNERS));
    }
    if (!localStorage.getItem(this.announcementsKey)) {
      localStorage.setItem(this.announcementsKey, JSON.stringify(FIRESTORE_INITIAL_ANNOUNCEMENTS));
    }
    if (!localStorage.getItem(this.adminConfigKey)) {
      localStorage.setItem(this.adminConfigKey, JSON.stringify(DEFAULT_ADMIN_CONFIG));
    }
  }

  initFirestoreSync() {
    if (!this.db) return;

    // 1. Sync Products Collection
    this.db.collection('products').onSnapshot((snapshot) => {
      if (snapshot.empty) {
        FIRESTORE_INITIAL_PRODUCTS.forEach(prod => {
          this.db.collection('products').doc(prod.id || prod.productCode).set(prod);
        });
      } else {
        const productsList = [];
        snapshot.forEach(doc => {
          productsList.push(doc.data());
        });

        const map = new Map();
        FIRESTORE_INITIAL_PRODUCTS.forEach(p => map.set(p.productCode || p.id, p));
        productsList.forEach(p => map.set(p.productCode || p.id, p));

        const cleanedList = Array.from(map.values());
        cleanedList.sort((a, b) => {
          const numA = parseInt((a.productCode || a.id).replace('SJ-', ''), 10) || 0;
          const numB = parseInt((b.productCode || b.id).replace('SJ-', ''), 10) || 0;
          return numA - numB;
        });

        localStorage.setItem(this.productsKey, JSON.stringify(cleanedList));
        if (window.renderProductsCatalog) window.renderProductsCatalog();
      }
    }, (error) => {
      console.warn("Firestore Products Sync Warning:", error);
    });

    // 2. Sync Banners Collection
    this.db.collection('banners').onSnapshot((snapshot) => {
      if (snapshot.empty) {
        FIRESTORE_INITIAL_BANNERS.forEach(banner => {
          this.db.collection('banners').doc(banner.id).set(banner);
        });
      } else {
        const bannersList = [];
        snapshot.forEach(doc => {
          bannersList.push(doc.data());
        });
        localStorage.setItem(this.bannersKey, JSON.stringify(bannersList));
        if (window.renderBanners) window.renderBanners();
      }
    }, (error) => {
      console.warn("Firestore Banners Sync Warning:", error);
    });

    // 3. Sync Announcements Collection
    this.db.collection('announcements').onSnapshot((snapshot) => {
      if (snapshot.empty) {
        FIRESTORE_INITIAL_ANNOUNCEMENTS.forEach(anc => {
          this.db.collection('announcements').doc(anc.id).set(anc);
        });
      } else {
        const ancList = [];
        snapshot.forEach(doc => {
          ancList.push(doc.data());
        });
        localStorage.setItem(this.announcementsKey, JSON.stringify(ancList));
        if (window.renderAnnouncements) window.renderAnnouncements();
      }
    }, (error) => {
      console.warn("Firestore Announcements Sync Warning:", error);
    });

    // 4. Sync Admin Security Settings
    this.db.collection('settings').doc('admin').onSnapshot((doc) => {
      if (doc.exists) {
        localStorage.setItem(this.adminConfigKey, JSON.stringify(doc.data()));
      } else {
        this.db.collection('settings').doc('admin').set(DEFAULT_ADMIN_CONFIG);
      }
    }, (error) => {
      console.warn("Firestore Admin Settings Sync Warning:", error);
    });
  }

  // --- ADMIN SECURITY & AUTHENTICATION METHODS ---
  getAdminConfig() {
    try {
      const data = localStorage.getItem(this.adminConfigKey);
      return data ? JSON.parse(data) : DEFAULT_ADMIN_CONFIG;
    } catch (e) {
      return DEFAULT_ADMIN_CONFIG;
    }
  }

  isAdminLoggedIn() {
    return localStorage.getItem(this.adminSessionKey) === 'true';
  }

  loginAdmin(username, password) {
    const config = this.getAdminConfig();
    if ((username === config.username || username === config.email) && password === config.password) {
      localStorage.setItem(this.adminSessionKey, 'true');
      return { success: true };
    }
    return { success: false, message: 'Invalid Admin Credentials' };
  }

  logoutAdmin() {
    localStorage.removeItem(this.adminSessionKey);
  }

  updateAdminPassword(newPassword) {
    const config = this.getAdminConfig();
    config.password = newPassword;
    localStorage.setItem(this.adminConfigKey, JSON.stringify(config));
    if (this.db) {
      this.db.collection('settings').doc('admin').set(config, { merge: true });
    }
    return true;
  }

  resetAdminPassword(email) {
    const config = this.getAdminConfig();
    if (email.toLowerCase() === config.email.toLowerCase() || email.toLowerCase() === config.username.toLowerCase()) {
      config.password = 'admin123';
      localStorage.setItem(this.adminConfigKey, JSON.stringify(config));
      if (this.db) {
        this.db.collection('settings').doc('admin').set(config, { merge: true });
      }
      return { success: true, message: 'Password reset to default "admin123". Please login and update your password.' };
    }
    return { success: false, message: 'Admin email not found.' };
  }

  // PRODUCTS API
  getAllProducts() {
    try {
      const data = localStorage.getItem(this.productsKey);
      if (!data) {
        localStorage.setItem(this.productsKey, JSON.stringify(FIRESTORE_INITIAL_PRODUCTS));
        return FIRESTORE_INITIAL_PRODUCTS;
      }
      const list = JSON.parse(data);
      const validCodes = new Set(FIRESTORE_INITIAL_PRODUCTS.map(p => p.productCode || p.id));
      const filtered = list.filter(p => validCodes.has(p.productCode || p.id));

      const map = new Map();
      FIRESTORE_INITIAL_PRODUCTS.forEach(p => map.set(p.productCode || p.id, p));
      filtered.forEach(p => map.set(p.productCode || p.id, p));

      const updatedList = Array.from(map.values()).sort((a, b) => {
        const hasOrderIndexA = typeof a.orderIndex === 'number' && !isNaN(a.orderIndex);
        const hasOrderIndexB = typeof b.orderIndex === 'number' && !isNaN(b.orderIndex);

        const valA = hasOrderIndexA
          ? a.orderIndex
          : (typeof a.order === 'number' && a.order > 0 ? a.order :
             typeof a.productNumber === 'number' && a.productNumber > 0 ? a.productNumber :
             parseInt((a.productCode || '').replace(/\D/g, ''), 10) || 0);

        const valB = hasOrderIndexB
          ? b.orderIndex
          : (typeof b.order === 'number' && b.order > 0 ? b.order :
             typeof b.productNumber === 'number' && b.productNumber > 0 ? b.productNumber :
             parseInt((b.productCode || '').replace(/\D/g, ''), 10) || 0);

        if (valA !== valB) return valA - valB;
        if (hasOrderIndexA !== hasOrderIndexB) return hasOrderIndexA ? -1 : 1;
        return (a.name || '').localeCompare(b.name || '');
      });
      localStorage.setItem(this.productsKey, JSON.stringify(updatedList));
      return updatedList;
    } catch (e) {
      return FIRESTORE_INITIAL_PRODUCTS;
    }
  }

  getProductByCode(code) {
    const products = this.getAllProducts();
    return products.find(p => p.productCode === code || p.id === code);
  }

  addProduct(newProduct) {
    const products = this.getAllProducts();
    const nextIndex = products.length + 1;
    const autoCode = `SJ-${String(nextIndex).padStart(3, '0')}`;
    const numPrice = Number(newProduct.price) || 1600;

    const itemToSave = {
      id: newProduct.productCode || autoCode,
      productCode: newProduct.productCode || autoCode,
      name: newProduct.name,
      category: newProduct.category || 'Educational Geometry Boards',
      price: numPrice,
      priceFormatted: `LKR ${numPrice.toLocaleString()}`,
      stockStatus: newProduct.stockStatus || 'In Stock',
      image: newProduct.image || 'images/Product-01.jpg',
      featured: newProduct.featured !== undefined ? Boolean(newProduct.featured) : (nextIndex <= 4),
      bestSeller: newProduct.bestSeller !== undefined ? Boolean(newProduct.bestSeller) : (nextIndex <= 4),
      newArrival: newProduct.newArrival !== undefined ? Boolean(newProduct.newArrival) : true,
      description: newProduct.description || 'Quality mathematics teaching aid.',
      modelCode: newProduct.modelCode || autoCode,
      targetLevel: newProduct.targetLevel || 'Secondary School Mathematics',
      features: newProduct.features || ['Solid Wood Construction', 'Curriculum Aligned'],
      learningPurpose: newProduct.learningPurpose || 'Helps students understand mathematical concepts visually.',
      orderIndex: newProduct.orderIndex !== undefined && newProduct.orderIndex !== null ? Number(newProduct.orderIndex) : undefined
    };

    products.push(itemToSave);
    localStorage.setItem(this.productsKey, JSON.stringify(products));

    if (this.db) {
      this.db.collection('products').doc(itemToSave.id).set(itemToSave);
    }
    return itemToSave;
  }

  updateProduct(code, updatedFields) {
    let products = this.getAllProducts();
    const idx = products.findIndex(p => p.productCode === code || p.id === code);
    if (idx !== -1) {
      if (updatedFields.price !== undefined) {
        updatedFields.price = Number(updatedFields.price);
        updatedFields.priceFormatted = `LKR ${updatedFields.price.toLocaleString()}`;
      }
      products[idx] = { ...products[idx], ...updatedFields };
      localStorage.setItem(this.productsKey, JSON.stringify(products));

      if (this.db) {
        this.db.collection('products').doc(products[idx].id || products[idx].productCode).set(products[idx], { merge: true });
      }
      return products[idx];
    }
    return null;
  }

  deleteProduct(code) {
    let products = this.getAllProducts();
    const itemToDelete = products.find(p => p.productCode === code || p.id === code);
    products = products.filter(p => p.productCode !== code && p.id !== code);
    localStorage.setItem(this.productsKey, JSON.stringify(products));

    if (this.db && itemToDelete) {
      this.db.collection('products').doc(itemToDelete.id || itemToDelete.productCode).delete();
    }
    return true;
  }

  toggleFeatured(code) {
    const p = this.getProductByCode(code);
    if (p) return this.updateProduct(code, { featured: !p.featured });
  }

  toggleBestSeller(code) {
    const p = this.getProductByCode(code);
    if (p) return this.updateProduct(code, { bestSeller: !p.bestSeller });
  }

  // ADVERTISEMENTS BANNERS API
  getAllBanners() {
    try {
      const data = localStorage.getItem(this.bannersKey);
      return data ? JSON.parse(data) : FIRESTORE_INITIAL_BANNERS;
    } catch (e) {
      return FIRESTORE_INITIAL_BANNERS;
    }
  }

  addBanner(newBanner) {
    const banners = this.getAllBanners();
    const item = {
      id: `banner-${Date.now()}`,
      title: newBanner.title,
      image: newBanner.image || 'images/Advertisement-1.jpg',
      subtitle: newBanner.subtitle || 'Institutional Campaign',
      tag: newBanner.tag || 'Promotional Campaign',
      contactNumber: '078 9095038',
      description: newBanner.description || 'Promotional banner.'
    };
    banners.push(item);
    localStorage.setItem(this.bannersKey, JSON.stringify(banners));

    if (this.db) {
      this.db.collection('banners').doc(item.id).set(item);
    }
    return item;
  }

  deleteBanner(id) {
    let banners = this.getAllBanners();
    banners = banners.filter(b => b.id !== id);
    localStorage.setItem(this.bannersKey, JSON.stringify(banners));

    if (this.db) {
      this.db.collection('banners').doc(id).delete();
    }
    return true;
  }

  // ANNOUNCEMENTS API
  getAllAnnouncements() {
    try {
      const data = localStorage.getItem(this.announcementsKey);
      const list = data ? JSON.parse(data) : FIRESTORE_INITIAL_ANNOUNCEMENTS;
      return list.sort((a, b) => (a.order || 0) - (b.order || 0));
    } catch (e) {
      return FIRESTORE_INITIAL_ANNOUNCEMENTS;
    }
  }

  getPublishedAnnouncements() {
    return this.getAllAnnouncements().filter(a => a.published !== false);
  }

  addAnnouncement(newAnc) {
    const list = this.getAllAnnouncements();
    const item = {
      id: `anc-${Date.now()}`,
      title: newAnc.title,
      date: newAnc.date || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
      image: newAnc.image || 'images/Announcement-01.jpg',
      shortDesc: newAnc.shortDesc || 'Institutional Announcement',
      published: true,
      order: list.length + 1
    };
    list.push(item);
    localStorage.setItem(this.announcementsKey, JSON.stringify(list));

    if (this.db) {
      this.db.collection('announcements').doc(item.id).set(item);
    }
    return item;
  }

  updateAnnouncement(id, fields) {
    let list = this.getAllAnnouncements();
    const idx = list.findIndex(a => a.id === id);
    if (idx !== -1) {
      list[idx] = { ...list[idx], ...fields };
      localStorage.setItem(this.announcementsKey, JSON.stringify(list));

      if (this.db) {
        this.db.collection('announcements').doc(id).set(list[idx], { merge: true });
      }
      return list[idx];
    }
    return null;
  }

  deleteAnnouncement(id) {
    let list = this.getAllAnnouncements();
    list = list.filter(a => a.id !== id);
    localStorage.setItem(this.announcementsKey, JSON.stringify(list));

    if (this.db) {
      this.db.collection('announcements').doc(id).delete();
    }
    return true;
  }

  togglePublishAnnouncement(id) {
    const list = this.getAllAnnouncements();
    const a = list.find(item => item.id === id);
    if (a) return this.updateAnnouncement(id, { published: !a.published });
  }

  // WhatsApp Order Link Generator
  getWhatsAppOrderUrl(productCode) {
    const p = this.getProductByCode(productCode);
    if (!p) return '#';

    const message = `Hello SJ Science & Maths Institution,

I would like to order:

Product: ${p.name}
Code: ${p.productCode}
Price: LKR ${p.price}`;

    return `https://wa.me/94789095038?text=${encodeURIComponent(message)}`;
  }
}

window.ProductStore = new FirestoreProductStore();
