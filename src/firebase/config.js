import { initializeApp } from "firebase/app";
import { getAuth, createUserWithEmailAndPassword } from "firebase/auth";
import { getFirestore, collection, getDocs, doc, writeBatch, deleteDoc, setDoc, getDoc } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAi0vaPhz7zEINYtpfxCurmOFSM5GzFpMQ",
  authDomain: "e-commerce-721d3.firebaseapp.com",
  projectId: "e-commerce-721d3",
  storageBucket: "e-commerce-721d3.firebasestorage.app",
  messagingSenderId: "597547376376",
  appId: "1:597547376376:web:e1a687cab1e2a98764250d",
  measurementId: "G-VNJVKTSDEM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

// ─── Dummy Products (15 items across 5 categories) ───────────────────────────
const initialProducts = [
  // ── Electronics ──
  {
    name: "AeroSound ANC Headphones",
    price: 299.99,
    description: "Experience absolute audio purity with state-of-the-art hybrid active noise cancellation, custom 40mm drivers, and 45-hour battery life. Folds flat for travel.",
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1524678606370-a47ad25cb82a?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.8,
    stock: 15
  },
  {
    name: "Apex Mechanical Keyboard",
    price: 159.99,
    description: "A compact 75% hot-swappable mechanical keyboard featuring pre-lubed linear switches, custom PBT keycaps, and a solid aluminum case with RGB per-key lighting.",
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1595225476474-87563907a212?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.7,
    stock: 8
  },
  {
    name: "Aura 34\" Curved Monitor",
    price: 499.99,
    description: "Boost your productivity and immersion with a 34-inch ultrawide 1440p curved panel, 144Hz refresh rate, 1ms response time, and professional color accuracy (98% DCI-P3).",
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1593640408182-31c228b29976?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.9,
    stock: 5
  },
  {
    name: "NovaCam 4K Webcam",
    price: 119.99,
    description: "Crystal-clear 4K 30fps webcam with Sony sensor, dual stereo microphones with noise suppression, auto-focus and HDR for professional video calls and streaming.",
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1587996379259-4690dc74e3e4?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.5,
    stock: 22
  },
  {
    name: "HyperCharge 20000mAh Power Bank",
    price: 79.99,
    description: "Massive 20,000mAh power bank with 65W GaN fast charging, supports PD3.0 and QC4+. Charges laptops, tablets, and 3 phones simultaneously via dual USB-C + USB-A.",
    category: "Electronics",
    imageUrl: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.6,
    stock: 40
  },

  // ── Apparel ──
  {
    name: "Heavyweight Core Hoodie",
    price: 85.00,
    description: "Premium 450GSM cotton hoodie designed with a relaxed streetwear fit, double-lined hood, and kangaroo pocket. Garment-dyed for a rich, lived-in color. Made to last.",
    category: "Apparel",
    imageUrl: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1578681994506-b8f463449011?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.6,
    stock: 25
  },
  {
    name: "Vanguard Cargo Pants",
    price: 110.00,
    description: "Water-resistant techwear cargo pants with 8 utility pockets, articulated knees, and adjustable ankle straps. DWR-coated shell repels light rain while maintaining breathability.",
    category: "Apparel",
    imageUrl: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1542272604-787c3835535d?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.5,
    stock: 12
  },
  {
    name: "Classic Leather Sneakers",
    price: 130.00,
    description: "Timeless sneakers crafted from top-grain Italian leather, featuring a comfortable OrthoLite insole, vulcanized rubber outsole, and tonal laces. Available in 6 colorways.",
    category: "Apparel",
    imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.8,
    stock: 18
  },

  // ── Lifestyle ──
  {
    name: "Neo Ceramic Diffuser",
    price: 45.00,
    description: "Minimalist ceramic essential oil diffuser with ultrasonic cool-mist technology, 7-color ambient lighting, 400ml tank capacity, and auto-shutoff safety feature.",
    category: "Lifestyle",
    imageUrl: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.4,
    stock: 30
  },
  {
    name: "ErgoComfort Office Chair",
    price: 349.99,
    description: "An ergonomic office chair engineered with 3D lumbar support, adjustable 3D armrests, dynamic tilt mechanism, and breathable mesh back. Certified for 8-hour work sessions.",
    category: "Lifestyle",
    imageUrl: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1587617425953-9075685e7a56?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.7,
    stock: 6
  },
  {
    name: "Ember Thermal Mug",
    price: 69.99,
    description: "App-controlled smart mug that maintains your perfect drink temperature from 120–145°F for up to 3 hours. Stainless steel interior, ceramic coating, wireless charging coaster included.",
    category: "Lifestyle",
    imageUrl: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.3,
    stock: 35
  },

  // ── Home & Kitchen ──
  {
    name: "Artisan Pour-Over Coffee Set",
    price: 55.00,
    description: "Hand-crafted Chemex-style glass pour-over set with gooseneck kettle, scale, and 100 bonded filters. Perfect for specialty coffee enthusiasts who want precise extraction control.",
    category: "Home & Kitchen",
    imageUrl: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.9,
    stock: 20
  },
  {
    name: "Chef's Damascus Knife Set",
    price: 189.99,
    description: "6-piece professional kitchen knife set forged from 67-layer VG-10 Damascus steel. Includes chef's, bread, utility, and paring knives with a magnetic acacia wood block.",
    category: "Home & Kitchen",
    imageUrl: "https://images.unsplash.com/photo-1593618998160-e34014e67546?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1593618998160-e34014e67546?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1565128346987-7d81b2b0c4b7?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.8,
    stock: 9
  },

  // ── Sports ──
  {
    name: "ProForm Adjustable Dumbbells",
    price: 239.99,
    description: "Space-saving adjustable dumbbell system that replaces 15 pairs of weights. Dial selects from 5 to 52.5 lbs in 2.5lb increments. Ergonomic handle with secure locking tray.",
    category: "Sports",
    imageUrl: "https://images.unsplash.com/photo-1534368420009-621bfab424a8?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1534368420009-621bfab424a8?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.7,
    stock: 14
  },
  {
    name: "Endure Trail Running Shoes",
    price: 155.00,
    description: "High-performance trail running shoes with Vibram Megagrip outsole, ReactFoam midsole cushioning, and waterproof Gore-Tex upper. Engineered for technical terrain and ultra-distances.",
    category: "Sports",
    imageUrl: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.6,
    stock: 17
  }
];

// ─── Dummy Users for Firestore ────────────────────────────────────────────────
const dummyUsers = [
  {
    uid: "admin_demo_001",
    email: "admin@nebula.store",
    displayName: "Admin User",
    role: "admin",
    createdAt: new Date("2026-01-01")
  },
  {
    uid: "user_demo_001",
    email: "alex.chen@email.com",
    displayName: "Alex Chen",
    role: "user",
    createdAt: new Date("2026-01-15")
  },
  {
    uid: "user_demo_002",
    email: "sarah.johnson@email.com",
    displayName: "Sarah Johnson",
    role: "user",
    createdAt: new Date("2026-02-10")
  },
  {
    uid: "user_demo_003",
    email: "marcus.hill@email.com",
    displayName: "Marcus Hill",
    role: "user",
    createdAt: new Date("2026-03-05")
  }
];

// ─── Dummy Orders ─────────────────────────────────────────────────────────────
const buildDummyOrders = (productDocs) => {
  // Helper: pick a product doc by index safely
  const p = (i) => productDocs[i % productDocs.length];

  return [
    {
      userId: "user_demo_001",
      userEmail: "alex.chen@email.com",
      userName: "Alex Chen",
      items: [
        { id: p(0).id, name: p(0).data().name, price: p(0).data().price, quantity: 1, imageUrl: p(0).data().imageUrl },
        { id: p(5).id, name: p(5).data().name, price: p(5).data().price, quantity: 2, imageUrl: p(5).data().imageUrl }
      ],
      totalAmount: p(0).data().price + p(5).data().price * 2 + 15 + (p(0).data().price + p(5).data().price * 2) * 0.08,
      shippingAddress: { fullName: "Alex Chen", address: "42 Nebula Avenue", city: "San Francisco", zip: "94103", country: "United States" },
      status: "completed",
      createdAt: new Date("2026-05-12T10:24:00")
    },
    {
      userId: "user_demo_001",
      userEmail: "alex.chen@email.com",
      userName: "Alex Chen",
      items: [
        { id: p(2).id, name: p(2).data().name, price: p(2).data().price, quantity: 1, imageUrl: p(2).data().imageUrl }
      ],
      totalAmount: p(2).data().price + 0 + p(2).data().price * 0.08,
      shippingAddress: { fullName: "Alex Chen", address: "42 Nebula Avenue", city: "San Francisco", zip: "94103", country: "United States" },
      status: "shipped",
      createdAt: new Date("2026-06-18T15:30:00")
    },
    {
      userId: "user_demo_002",
      userEmail: "sarah.johnson@email.com",
      userName: "Sarah Johnson",
      items: [
        { id: p(7).id, name: p(7).data().name, price: p(7).data().price, quantity: 1, imageUrl: p(7).data().imageUrl },
        { id: p(8).id, name: p(8).data().name, price: p(8).data().price, quantity: 1, imageUrl: p(8).data().imageUrl }
      ],
      totalAmount: p(7).data().price + p(8).data().price + 0 + (p(7).data().price + p(8).data().price) * 0.08,
      shippingAddress: { fullName: "Sarah Johnson", address: "18 Cosmos Lane", city: "Austin", zip: "78701", country: "United States" },
      status: "processing",
      createdAt: new Date("2026-07-01T09:15:00")
    },
    {
      userId: "user_demo_002",
      userEmail: "sarah.johnson@email.com",
      userName: "Sarah Johnson",
      items: [
        { id: p(11).id, name: p(11).data().name, price: p(11).data().price, quantity: 1, imageUrl: p(11).data().imageUrl },
        { id: p(13).id, name: p(13).data().name, price: p(13).data().price, quantity: 1, imageUrl: p(13).data().imageUrl }
      ],
      totalAmount: p(11).data().price + p(13).data().price + 0 + (p(11).data().price + p(13).data().price) * 0.08,
      shippingAddress: { fullName: "Sarah Johnson", address: "18 Cosmos Lane", city: "Austin", zip: "78701", country: "United States" },
      status: "completed",
      createdAt: new Date("2026-04-20T11:00:00")
    },
    {
      userId: "user_demo_003",
      userEmail: "marcus.hill@email.com",
      userName: "Marcus Hill",
      items: [
        { id: p(1).id, name: p(1).data().name, price: p(1).data().price, quantity: 1, imageUrl: p(1).data().imageUrl },
        { id: p(3).id, name: p(3).data().name, price: p(3).data().price, quantity: 1, imageUrl: p(3).data().imageUrl },
        { id: p(4).id, name: p(4).data().name, price: p(4).data().price, quantity: 2, imageUrl: p(4).data().imageUrl }
      ],
      totalAmount: p(1).data().price + p(3).data().price + p(4).data().price * 2 + 0 + (p(1).data().price + p(3).data().price + p(4).data().price * 2) * 0.08,
      shippingAddress: { fullName: "Marcus Hill", address: "9 Pulsar Drive", city: "Seattle", zip: "98101", country: "United States" },
      status: "shipped",
      createdAt: new Date("2026-06-25T14:45:00")
    },
    {
      userId: "user_demo_003",
      userEmail: "marcus.hill@email.com",
      userName: "Marcus Hill",
      items: [
        { id: p(9).id, name: p(9).data().name, price: p(9).data().price, quantity: 1, imageUrl: p(9).data().imageUrl }
      ],
      totalAmount: p(9).data().price + 0 + p(9).data().price * 0.08,
      shippingAddress: { fullName: "Marcus Hill", address: "9 Pulsar Drive", city: "Seattle", zip: "98101", country: "United States" },
      status: "processing",
      createdAt: new Date("2026-07-03T08:00:00")
    }
  ];
};

// ─── Seed Functions ───────────────────────────────────────────────────────────

/** Seeds products only if the collection is empty. */
export async function seedProductsIfEmpty() {
  try {
    const productsRef = collection(db, "products");
    const snapshot = await getDocs(productsRef);
    if (snapshot.empty) {
      console.log("Database is empty. Seeding products...");
      const batch = writeBatch(db);
      initialProducts.forEach((product) => {
        const docRef = doc(productsRef);
        batch.set(docRef, { ...product, createdAt: new Date() });
      });
      await batch.commit();
      console.log("Products successfully seeded!");
    } else {
      console.log("Database already contains products. Skipping seed.");
    }
  } catch (error) {
    console.error("Error seeding products:", error);
  }
}

/** Deletes all existing products and re-seeds with the full catalog. */
export async function forceReseedProducts() {
  try {
    const productsRef = collection(db, "products");
    const snapshot = await getDocs(productsRef);

    // Delete all existing
    const deleteBatch = writeBatch(db);
    snapshot.docs.forEach((d) => deleteBatch.delete(d.ref));
    await deleteBatch.commit();

    // Re-insert
    const insertBatch = writeBatch(db);
    initialProducts.forEach((product) => {
      const docRef = doc(productsRef);
      insertBatch.set(docRef, { ...product, createdAt: new Date() });
    });
    await insertBatch.commit();
    console.log("Products force re-seeded successfully!");
    return { success: true, count: initialProducts.length };
  } catch (error) {
    console.error("Error force re-seeding products:", error);
    return { success: false, error: error.message };
  }
}

/** Seeds dummy user documents into the `users` Firestore collection. */
export async function seedDummyUsers() {
  try {
    const usersRef = collection(db, "users");
    const snapshot = await getDocs(usersRef);
    const existingIds = snapshot.docs.map((d) => d.id);

    const batch = writeBatch(db);
    let added = 0;
    dummyUsers.forEach((user) => {
      if (!existingIds.includes(user.uid)) {
        const userDocRef = doc(db, "users", user.uid);
        batch.set(userDocRef, user);
        added++;
      }
    });

    if (added > 0) {
      await batch.commit();
      console.log(`${added} dummy users seeded!`);
    } else {
      console.log("Dummy users already exist. Skipping.");
    }
    return { success: true, added };
  } catch (error) {
    console.error("Error seeding dummy users:", error);
    return { success: false, error: error.message };
  }
}

/** Seeds dummy orders. Requires products to already exist. */
export async function seedDummyOrders() {
  try {
    // First check if orders already seeded
    const ordersRef = collection(db, "orders");
    const ordersSnap = await getDocs(ordersRef);
    if (!ordersSnap.empty) {
      console.log("Orders already exist. Skipping order seed.");
      return { success: true, skipped: true };
    }

    // Get all products to reference
    const productsRef = collection(db, "products");
    const productsSnap = await getDocs(productsRef);
    if (productsSnap.empty) {
      return { success: false, error: "No products found. Please seed products first." };
    }

    const dummyOrders = buildDummyOrders(productsSnap.docs);

    const batch = writeBatch(db);
    dummyOrders.forEach((order) => {
      const orderDocRef = doc(ordersRef);
      batch.set(orderDocRef, order);
    });
    await batch.commit();

    console.log(`${dummyOrders.length} dummy orders seeded!`);
    return { success: true, count: dummyOrders.length };
  } catch (error) {
    console.error("Error seeding dummy orders:", error);
    return { success: false, error: error.message };
  }
}

/**
 * Creates the admin Firebase Auth account and sets role:admin in Firestore.
 * Email : vijesh@gmail.com
 * Password: 123456  (Firebase minimum is 6 characters)
 */
export async function seedAdminUser() {
  const ADMIN_EMAIL = "vijesh@gmail.com";
  const ADMIN_PASSWORD = "123456"; // Firebase requires min 6 chars
  try {
    // Try creating the auth user
    let uid;
    try {
      const cred = await createUserWithEmailAndPassword(auth, ADMIN_EMAIL, ADMIN_PASSWORD);
      uid = cred.user.uid;
    } catch (authErr) {
      if (authErr.code === "auth/email-already-in-use") {
        // User already exists in Auth — just ensure Firestore doc is admin
        console.log("Admin auth user already exists. Ensuring Firestore role...");
        // We can't get the UID without logging in, so we check existing users docs
        const usersRef = collection(db, "users");
        const snap = await getDocs(usersRef);
        const existing = snap.docs.find((d) => d.data().email === ADMIN_EMAIL);
        if (existing) {
          await setDoc(doc(db, "users", existing.id), {
            ...existing.data(),
            role: "admin",
            displayName: "Vijesh (Admin)"
          });
          return { success: true, message: "Admin role updated for existing user." };
        }
        return { success: false, error: "User exists in Auth but no Firestore doc found." };
      }
      throw authErr;
    }

    // Write Firestore user doc with admin role
    await setDoc(doc(db, "users", uid), {
      uid,
      email: ADMIN_EMAIL,
      displayName: "Vijesh (Admin)",
      role: "admin",
      createdAt: new Date()
    });

    console.log("Admin account created successfully!");
    return { success: true, uid };
  } catch (error) {
    console.error("Error creating admin account:", error);
    return { success: false, error: error.message };
  }
}

/** Deletes all orders (for re-seeding). */
export async function clearOrders() {
  try {
    const ordersRef = collection(db, "orders");
    const snapshot = await getDocs(ordersRef);
    const batch = writeBatch(db);
    snapshot.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
    return { success: true, deleted: snapshot.docs.length };
  } catch (error) {
    console.error("Error clearing orders:", error);
    return { success: false, error: error.message };
  }
}
