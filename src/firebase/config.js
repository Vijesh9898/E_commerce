import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, collection, getDocs, doc, writeBatch } from "firebase/firestore";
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

// Seed Products Data
const initialProducts = [
  {
    name: "AeroSound ANC Headphones",
    price: 299.99,
    description: "Experience absolute audio purity with state-of-the-art hybrid active noise cancellation, custom 40mm drivers, and 45-hour battery life.",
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
    description: "A compact 75% hot-swappable mechanical keyboard featuring pre-lubed linear switches, custom PBT keycaps, and a solid aluminum case.",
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
    description: "Boost your productivity and immersion with a 34-inch ultrawide 1440p curved panel, 144Hz refresh rate, and professional color accuracy.",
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
    name: "Heavyweight Core Hoodie",
    price: 85.00,
    description: "Premium 450GSM cotton hoodie designed with a relaxed streetwear fit, double-lined hood, and kangaroo pocket. Made to last.",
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
    description: "Water-resistant techwear cargo pants with multiple utility pockets, articulated knees, and adjustable ankle straps.",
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
    description: "Timeless sneakers crafted from top-grain Italian leather, featuring a comfortable OrthoLite insole and a vulcanized rubber outsole.",
    category: "Apparel",
    imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.8,
    stock: 18
  },
  {
    name: "Neo Ceramic Diffuser",
    price: 45.00,
    description: "Minimalist ceramic essential oil diffuser with ultrasonic cool-mist technology, 7-color ambient lighting, and auto-shutoff.",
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
    description: "An ergonomic office chair engineered with 3D lumbar support, adjustable 3D armrests, dynamic tilt mechanism, and breathable mesh back.",
    category: "Lifestyle",
    imageUrl: "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=800&auto=format&fit=crop&q=80",
    images: [
      "https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=800&auto=format&fit=crop&q=80",
      "https://images.unsplash.com/photo-1587617425953-9075685e7a56?w=800&auto=format&fit=crop&q=80"
    ],
    rating: 4.7,
    stock: 6
  }
];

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
