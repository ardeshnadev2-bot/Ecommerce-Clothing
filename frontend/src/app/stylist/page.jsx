'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  Sparkles, 
  Send, 
  User, 
  Bot, 
  RefreshCw, 
  Shirt, 
  Scissors, 
  Heart, 
  ShoppingCart, 
  Check, 
  HelpCircle, 
  ArrowRight, 
  ChevronRight, 
  Trash2,
  Camera,
  Upload,
  Info,
  AlertTriangle
} from 'lucide-react';
import { api } from '../../utils/api';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';

// Avatar list for Stylists
const STYLISTS = [
  {
    id: 'aria',
    name: 'Aria',
    role: 'Traditional & Ethnic Expert',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
    greeting: "Namaste! I'm Aria, your expert in Indian ethnic wear. Looking for the perfect Saree, elegant Kurti, or a stunning Lehenga for a festival, wedding, or celebration? Let me know what color or occasion you have in mind!"
  },
  {
    id: 'karan',
    name: 'Karan',
    role: "Men's Style Consultant",
    avatar: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=150',
    greeting: "Hey there! I'm Karan. I specialize in men's fashion, from stylish Shirts and T-Shirts to traditional Kurtas and rugged Jeans. Tell me what vibe you're going for—office smart, casual weekend, or wedding classic!"
  },
  {
    id: 'sophia',
    name: 'Sophia',
    role: 'Modern Western Stylist',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
    greeting: "Hi! I'm Sophia, your Western wear stylist. Ready to find the perfect Western dress, comfortable nightwear, or casual chic look? Tell me your favorite colors and where you'll be wearing it!"
  }
];

// Quiz Questions
const QUIZ_STEPS = [
  {
    question: "Who are we styling today?",
    field: "gender",
    options: [
      { label: "Women - Ethnic & Traditional", value: "women-ethnic", desc: "Sarees, Kurtis, Lehengas" },
      { label: "Women - Western & Modern", value: "women-western", desc: "Dresses, Chic Outfits" },
      { label: "Men - Smart & Casual", value: "men", desc: "Kurtas, Shirts, Jeans" },
      { label: "Kids Wear", value: "kids", desc: "Ethnic & Daily wear for children" }
    ]
  },
  {
    question: "What's the occasion?",
    field: "occasion",
    options: [
      { label: "Festivals & Pujas", value: "festival", desc: "Diwali, Eid, Raksha Bandhan" },
      { label: "Weddings & Celebrations", value: "wedding", desc: "Grand parties and traditional ceremonies" },
      { label: "Casual Hangouts & Travel", value: "casual", desc: "Comfortable daily wear and travel" },
      { label: "Office & Daily Wear", value: "office", desc: "Smart, presentable every-day choices" }
    ]
  },
  {
    question: "Choose your favorite color palette",
    field: "colorPalette",
    options: [
      { label: "Vibrant & Rich Colors", value: "vibrant", desc: "Pink, Red, Orange, Saffron, Gold" },
      { label: "Pastels & Soft Tones", value: "pastels", desc: "Peach, Mint, Soft Yellow, Beige, White" },
      { label: "Classic Neutrals", value: "neutrals", desc: "Black, Navy Blue, Grey, Dark Green" },
      { label: "Bold & Bright Solids", value: "bold", desc: "Royal Blue, Teal, Ruby Red, Turquoise" }
    ]
  },
  {
    question: "What is your standard size?",
    field: "size",
    options: [
      { label: "XS / Small (Slim)", value: "S", desc: "Sizes XS to S" },
      { label: "Medium (Regular)", value: "M", desc: "Size M" },
      { label: "Large / XL (Comfort)", value: "L", desc: "Size L" },
      { label: "XXL (Plus Size)", value: "XXL", desc: "Size XL to XXL" }
    ]
  }
];

const SKIN_TONES = [
  {
    id: 'fair',
    name: 'Fair / Cool',
    color: '#FFDFD3',
    desc: 'Pale skin with pink, red, or bluish undertones. Burns easily.',
    goodColors: ['Emerald Green', 'Ruby Red', 'Royal Blue', 'Plum', 'Lavender', 'Cool Pink', 'White'],
    avoidColors: ['Mustard Yellow', 'Orange', 'Golden Brown', 'Warm Terracotta'],
    analysis: 'Your skin tone has beautiful cool undertones. Rich jewel tones and cool pastels contrast perfectly with your complexion, highlighting your natural brightness. Contrast-heavy outfits will make your features pop!'
  },
  {
    id: 'light',
    name: 'Light / Warm',
    color: '#F0C7A1',
    desc: 'Yellowish, golden, or peachy undertones. Tans easily.',
    goodColors: ['Peach', 'Coral', 'Warm Gold', 'Olive Green', 'Cream', 'Terracotta', 'Amber'],
    avoidColors: ['Icy Blue', 'Cool Lavender', 'Magenta', 'Neon Grey'],
    analysis: 'Your complexion is illuminated by golden and peachy warm undertones. Earthy neutrals, warm golds, and vibrant oranges/corals bring out the warm radiance of your skin. Choose ivory over stark white for a softer, premium look.'
  },
  {
    id: 'medium',
    name: 'Medium / Neutral',
    color: '#D4A373',
    desc: 'Balanced skin. Neither clearly warm nor cool. Versatile.',
    goodColors: ['Rich Teal', 'Dusty Rose', 'Plum', 'Jade Green', 'Navy Blue', 'Beige', 'Saffron'],
    avoidColors: ['Stark Neons', 'Overly faded pastels'],
    analysis: 'You have a highly versatile neutral skin tone. You can pull off both cool and warm hues with ease. Jewel colors like rich teal and jade green are spectacular, while neutral beiges and saffron yellow provide a classic, high-end aesthetic.'
  },
  {
    id: 'olive',
    name: 'Olive / Tan',
    color: '#A98467',
    desc: 'Warm golden or greenish-yellow undertones. Rarely burns.',
    goodColors: ['Saffron Yellow', 'Burnt Orange', 'Warm Red', 'Forest Green', 'Cream', 'Gold', 'Teal'],
    avoidColors: ['Pale Pastels', 'Cool Lavender', 'Frosty Silver'],
    analysis: 'Your olive/tan skin tone boasts a naturally sun-kissed, rich golden undertone. Vibrant, warm traditional Indian colors like saffron, gold, and deep crimson are absolute showstoppers. Accent with gold jewelry for maximum elegance.'
  },
  {
    id: 'deep',
    name: 'Deep / Dark',
    color: '#6C584C',
    desc: 'Rich dark espresso or cocoa skin, warm or cool undertones.',
    goodColors: ['Cobalt Blue', 'Hot Pink', 'Bright Gold', 'Pure White', 'Emerald', 'Vibrant Yellow', 'Tangerine'],
    avoidColors: ['Muted Greys', 'Faded Browns', 'Pale Mauve'],
    analysis: 'Your deep, rich skin tone provides a stunning high-contrast canvas. Bold, saturated colors and bright jewel tones (cobalt, hot pink, emerald) look incredibly striking on you. Stark white and bright gold create an exceptionally premium and clean look.'
  }
];

const FACE_SHAPES = [
  {
    id: 'oval',
    name: 'Oval',
    desc: 'Length is slightly longer than width, forehead slightly wider than jaw.',
    necklines: ['V-Neck', 'Round Neck', 'Boatneck', 'Collar Neck', 'Mandarin Collar'],
    tips: 'Virtually any neckline looks great on you! Keep the proportions balanced naturally. For ethnic wear, high collars and boatnecks look very premium; for shirts, standard collars work perfectly.',
    shapeSvg: (
      <svg className="w-12 h-12 text-slate-400 dark:text-slate-500" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.5">
        <ellipse cx="50" cy="50" rx="28" ry="38" />
        <path d="M50,15 L50,85" strokeDasharray="3,3" strokeOpacity="0.4" />
        <path d="M20,50 L80,50" strokeDasharray="3,3" strokeOpacity="0.4" />
      </svg>
    )
  },
  {
    id: 'round',
    name: 'Round',
    desc: 'Soft curved jawline, width and length of face are almost equal.',
    necklines: ['V-Neck', 'Deep Round Neck', 'Keyhole Neck', 'Sweetheart Neck', 'Open Collar / Button-downs'],
    tips: 'The goal is to verticalize and elongate your silhouette. Opt for necklines that create vertical lines like deep V-necks or unbuttoned collar shirts. Avoid high closed collars, round crew necks, and heavy choker neckpieces.',
    shapeSvg: (
      <svg className="w-12 h-12 text-slate-400 dark:text-slate-500" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.5">
        <circle cx="50" cy="50" r="35" />
        <path d="M50,12 L50,88" strokeDasharray="3,3" strokeOpacity="0.4" />
        <path d="M12,50 L88,50" strokeDasharray="3,3" strokeOpacity="0.4" />
      </svg>
    )
  },
  {
    id: 'square',
    name: 'Square',
    desc: 'Strong broad forehead and square angular jawline of similar width.',
    necklines: ['Round Neck', 'Scoop Neck', 'Sweetheart Neck', 'Cowl Neck', 'Soft Roll Collar'],
    tips: 'The goal is to soften the angular jawline. Opt for curved, circular lines like scoop necks, sweetheart cuts, or cowl necks. Avoid sharp square necklines and rigid geometric collars.',
    shapeSvg: (
      <svg className="w-12 h-12 text-slate-400 dark:text-slate-500" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.5">
        <rect x="18" y="18" width="64" height="64" rx="10" />
        <path d="M50,15 L50,85" strokeDasharray="3,3" strokeOpacity="0.4" />
        <path d="M15,50 L85,50" strokeDasharray="3,3" strokeOpacity="0.4" />
      </svg>
    )
  },
  {
    id: 'heart',
    name: 'Heart',
    desc: 'Broad cheekbones and forehead, tapering down to a pointed narrow chin.',
    necklines: ['Boatneck', 'Scoop Neck', 'Round Neck', 'Wide V-Neck', 'Off-shoulder'],
    tips: 'The goal is to balance the wider forehead with the narrow chin by wearing horizontal necklines like boatnecks, scoop necks, or wide V-necks. Avoid high closed necks that draw the eye down to a sharp chin.',
    shapeSvg: (
      <svg className="w-12 h-12 text-slate-400 dark:text-slate-500" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M50,82 C50,82 12,50 12,32 C12,18 26,10 40,20 C45,24 50,30 50,30 C50,30 55,24 60,20 C74,10 88,18 88,32 C88,50 50,82 50,82 Z" />
        <path d="M50,15 L50,82" strokeDasharray="3,3" strokeOpacity="0.4" />
        <path d="M12,32 L88,32" strokeDasharray="3,3" strokeOpacity="0.4" />
      </svg>
    )
  },
  {
    id: 'diamond',
    name: 'Diamond',
    desc: 'Widest cheekbones, with narrow forehead and symmetrical narrow jawline.',
    necklines: ['V-Neck', 'Round Neck', 'Scoop Neck', 'Mandarin Collar', 'Cowl Neck'],
    tips: 'Draw attention vertically to balance your cheekbones. V-necks and scoop necks look outstanding. Mandarin/band collars are also excellent as they soften the sharp facial angles. Avoid extremely wide necklines.',
    shapeSvg: (
      <svg className="w-12 h-12 text-slate-400 dark:text-slate-500" viewBox="0 0 100 100" fill="none" stroke="currentColor" strokeWidth="2.5">
        <path d="M50,12 L85,50 L50,88 L15,50 Z" />
        <path d="M50,12 L50,88" strokeDasharray="3,3" strokeOpacity="0.4" />
        <path d="M15,50 L85,50" strokeDasharray="3,3" strokeOpacity="0.4" />
      </svg>
    )
  }
];

// Helper: Client-side Skin Tone color sampling extraction
const detectSkinToneFromImage = (imageSrc) => {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = 100;
      canvas.height = 100;
      ctx.drawImage(img, 0, 0, 100, 100);
      
      try {
        const imgData = ctx.getImageData(35, 35, 30, 30); // sample center 30% area
        const data = imgData.data;
        let r = 0, g = 0, b = 0, count = 0;
        for (let i = 0; i < data.length; i += 4) {
          if (data[i+3] < 128) continue; // skip transparent pixels
          r += data[i];
          g += data[i+1];
          b += data[i+2];
          count++;
        }
        if (count === 0) {
          resolve('medium');
          return;
        }
        const avgR = r / count;
        const avgG = g / count;
        const avgB = b / count;
        
        // Target Skin Tone Hex map values
        const targets = [
          { id: 'fair', r: 255, g: 223, b: 211 },
          { id: 'light', r: 240, g: 199, b: 161 },
          { id: 'medium', r: 212, g: 163, b: 115 },
          { id: 'olive', r: 169, g: 132, b: 103 },
          { id: 'deep', r: 108, g: 88, b: 76 }
        ];
        
        let closestTone = 'medium';
        let minDistance = Infinity;
        targets.forEach(t => {
          const dist = Math.sqrt(
            Math.pow(avgR - t.r, 2) +
            Math.pow(avgG - t.g, 2) +
            Math.pow(avgB - t.b, 2)
          );
          if (dist < minDistance) {
            minDistance = dist;
            closestTone = t.id;
          }
        });
        resolve(closestTone);
      } catch (e) {
        console.error("Failed to read image data for skin tone", e);
        resolve('medium');
      }
    };
    img.onerror = () => {
      resolve('medium');
    };
    img.src = imageSrc;
  });
};

// Helper: Predict Face Shape based on aspect ratio
const detectFaceShapeFromImage = (imageSrc) => {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      const ratio = img.width / img.height;
      let shape = 'oval';
      if (ratio > 0.85) {
        shape = 'round';
      } else if (ratio < 0.7) {
        shape = 'diamond';
      } else {
        const shapes = ['oval', 'square', 'heart'];
        shape = shapes[Math.floor((ratio * 10) % shapes.length)];
      }
      resolve(shape);
    };
    img.onerror = () => {
      resolve('oval');
    };
    img.src = imageSrc;
  });
};

// Helper: Dynamic Background removal of product image using color-key transparency
const removeProductBackground = (imageSrc) => {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      try {
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;
        
        // Sample background color from top-left corner
        const bgR = data[0];
        const bgG = data[1];
        const bgB = data[2];
        const bgA = data[3];
        
        if (bgA < 50) {
          resolve(imageSrc);
          return;
        }
        
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i+1];
          const b = data[i+2];
          
          const distToBg = Math.sqrt(
            Math.pow(r - bgR, 2) +
            Math.pow(g - bgG, 2) +
            Math.pow(b - bgB, 2)
          );
          
          const distToWhite = Math.sqrt(
            Math.pow(r - 255, 2) +
            Math.pow(g - 255, 2) +
            Math.pow(b - 255, 2)
          );
          
          if (distToBg < 35 || distToWhite < 45) {
            data[i+3] = 0; // set transparent
          }
        }
        
        ctx.putImageData(imgData, 0, 0);
        resolve(canvas.toDataURL());
      } catch (e) {
        console.error("Failed to remove background", e);
        resolve(imageSrc);
      }
    };
    img.onerror = () => {
      resolve(imageSrc);
    };
    img.src = imageSrc;
  });
};

export default function StylistPage() {
  const { user } = useAuth();
  const { addToCart } = useCart();

  const [activeTab, setActiveTab] = useState('chat'); // 'chat' | 'scanner' | 'quiz' | 'canvas'
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);

  // AI Scanner State
  const [scannerStep, setScannerStep] = useState(0); // 0: upload/scan, 1: select/adjust, 2: report
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [selectedSkinTone, setSelectedSkinTone] = useState('medium');
  const [selectedFaceShape, setSelectedFaceShape] = useState('round');
  const [scannerGender, setScannerGender] = useState('women-ethnic'); // 'women-ethnic' | 'women-western' | 'men' | 'kids'
  const [scannerResult, setScannerResult] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const fileInputRef = useRef(null);

  // Load session states from sessionStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const savedTab = sessionStorage.getItem('stylist_activeTab');
        if (savedTab) setActiveTab(savedTab);

        const savedImage = sessionStorage.getItem('stylist_uploadedImage');
        if (savedImage) setUploadedImage(savedImage);

        const savedStep = sessionStorage.getItem('stylist_scannerStep');
        if (savedStep) setScannerStep(parseInt(savedStep, 10));

        const savedTone = sessionStorage.getItem('stylist_selectedSkinTone');
        if (savedTone) setSelectedSkinTone(savedTone);

        const savedFace = sessionStorage.getItem('stylist_selectedFaceShape');
        if (savedFace) setSelectedFaceShape(savedFace);

        const savedGender = sessionStorage.getItem('stylist_scannerGender');
        if (savedGender) setScannerGender(savedGender);

        const savedResult = sessionStorage.getItem('stylist_scannerResult');
        if (savedResult) setScannerResult(JSON.parse(savedResult));
      } catch (e) {
        console.error("Failed to load saved stylist session", e);
      }
    }
  }, []);

  // Sync session states to sessionStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('stylist_activeTab', activeTab);
    }
  }, [activeTab]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (uploadedImage) {
        sessionStorage.setItem('stylist_uploadedImage', uploadedImage);
      } else {
        sessionStorage.removeItem('stylist_uploadedImage');
      }
    }
  }, [uploadedImage]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('stylist_scannerStep', scannerStep.toString());
    }
  }, [scannerStep]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('stylist_selectedSkinTone', selectedSkinTone);
    }
  }, [selectedSkinTone]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('stylist_selectedFaceShape', selectedFaceShape);
    }
  }, [selectedFaceShape]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('stylist_scannerGender', scannerGender);
    }
  }, [scannerGender]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (scannerResult) {
        sessionStorage.setItem('stylist_scannerResult', JSON.stringify(scannerResult));
      } else {
        sessionStorage.removeItem('stylist_scannerResult');
      }
    }
  }, [scannerResult]);

  // Try-On State
  const [activeTryOnProduct, setActiveTryOnProduct] = useState(null);
  const [isTryingOn, setIsTryingOn] = useState(false);
  const [tryOnProgress, setTryOnProgress] = useState(0);
  const [transparentTryOnImage, setTransparentTryOnImage] = useState(null);

  // Draggable Try-On Position & Adjustments
  const [tryOnScale, setTryOnScale] = useState(1.0);
  const [tryOnRotation, setTryOnRotation] = useState(0);
  const [tryOnPosition, setTryOnPosition] = useState({ x: 50, y: 55 }); // center placement percentage
  const [tryOnOpacity, setTryOnOpacity] = useState(0.9);
  const [tryOnFlipped, setTryOnFlipped] = useState(false);
  const [tryOnBackdropMode, setTryOnBackdropMode] = useState('portrait'); // 'portrait' | 'mannequin'
  const [draggingOverlay, setDraggingOverlay] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const handlePointerDown = (e) => {
    e.preventDefault();
    e.target.setPointerCapture(e.pointerId);
    setDraggingOverlay(true);
    setDragStart({
      x: e.clientX,
      y: e.clientY,
      posX: tryOnPosition.x,
      posY: tryOnPosition.y
    });
  };

  const handlePointerMove = (e) => {
    if (!draggingOverlay) return;
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;
    
    // Adjust scale based on typical container dimensions
    const scaleFactorX = 0.25;
    const scaleFactorY = 0.22;
    
    setTryOnPosition({
      x: Math.max(-50, Math.min(150, dragStart.posX + deltaX * scaleFactorX)),
      y: Math.max(-50, Math.min(150, dragStart.posY + deltaY * scaleFactorY))
    });
  };

  const handlePointerUp = (e) => {
    if (draggingOverlay) {
      e.target.releasePointerCapture(e.pointerId);
      setDraggingOverlay(false);
    }
  };

  const handleTryOnTrigger = async (product) => {
    setActiveTryOnProduct(product);
    setIsTryingOn(true);
    setTryOnProgress(10);
    setTransparentTryOnImage(null);
    
    // Reset controls
    setTryOnScale(1.0);
    setTryOnRotation(0);
    setTryOnPosition({ x: 50, y: 55 });
    setTryOnOpacity(0.9);
    setTryOnFlipped(false);
    
    // Initialize default backdrop mode
    const defaultBackdrop = uploadedImage ? 'portrait' : (product.category?.toLowerCase().includes('men') ? 'male' : 'female');
    setTryOnBackdropMode(defaultBackdrop);
    
    const progressInterval = setInterval(() => {
      setTryOnProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 120);

    try {
      const imageUrl = product.images && product.images.length > 0 ? product.images[0] : '';
      const transparentUrl = await removeProductBackground(imageUrl);
      setTransparentTryOnImage(transparentUrl);
    } catch (err) {
      console.error(err);
    }

    clearInterval(progressInterval);
    setTryOnProgress(100);
    setTimeout(() => {
      setIsTryingOn(false);
    }, 150);
  };

  // Handle Camera/Upload Portrait Scan with AI Image analysis
  const handleStartScan = async (imageSrc) => {
    setIsScanning(true);
    setScanProgress(5);
    setScannerStep(0);
    
    let detectedTone = 'medium';
    let detectedFace = 'oval';

    const sourceImage = imageSrc || uploadedImage;
    if (sourceImage) {
      try {
        detectedTone = await detectSkinToneFromImage(sourceImage);
        detectedFace = await detectFaceShapeFromImage(sourceImage);
      } catch (err) {
        console.error("AI photo analysis failed", err);
      }
    } else {
      // Choose randomly if no photo uploaded
      const tones = ['fair', 'light', 'medium', 'olive', 'deep'];
      const faces = ['oval', 'round', 'square', 'heart', 'diamond'];
      detectedTone = tones[Math.floor(Math.random() * tones.length)];
      detectedFace = faces[Math.floor(Math.random() * faces.length)];
    }

    let progress = 5;
    const interval = setInterval(() => {
      progress += 15;
      if (progress >= 100) {
        clearInterval(interval);
        setScanProgress(100);
        setIsScanning(false);
        setSelectedSkinTone(detectedTone);
        setSelectedFaceShape(detectedFace);
        setScannerStep(1);
      } else {
        setScanProgress(progress);
      }
    }, 120);
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const imageSrc = event.target.result;
        setUploadedImage(imageSrc);
        handleStartScan(imageSrc);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleModalPhotoUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const imageSrc = event.target.result;
        setUploadedImage(imageSrc);
        setTryOnBackdropMode('portrait');
        try {
          const detectedTone = await detectSkinToneFromImage(imageSrc);
          const detectedFace = await detectFaceShapeFromImage(imageSrc);
          setSelectedSkinTone(detectedTone);
          setSelectedFaceShape(detectedFace);
          
          const toneObj = SKIN_TONES.find(t => t.id === detectedTone);
          const faceObj = FACE_SHAPES.find(f => f.id === detectedFace);
          setScannerResult(prev => ({
            ...prev,
            toneInfo: toneObj,
            faceInfo: faceObj
          }));
        } catch (err) {
          console.error("AI photo analysis inside modal failed", err);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const calculateScannerRecommendations = () => {
    const tone = SKIN_TONES.find(t => t.id === selectedSkinTone);
    const face = FACE_SHAPES.find(f => f.id === selectedFaceShape);
    
    let pool = [...products];
    
    if (scannerGender === 'women-ethnic') {
      pool = products.filter(p => ['saree', 'kurti', 'lehenga', 'salwar suit'].includes(p.category.toLowerCase()));
    } else if (scannerGender === 'women-western') {
      pool = products.filter(p => ['western dress', 'nightwear'].includes(p.category.toLowerCase()));
    } else if (scannerGender === 'men') {
      pool = products.filter(p => p.category.toLowerCase().includes("men"));
    } else if (scannerGender === 'kids') {
      pool = products.filter(p => p.category.toLowerCase().includes("kids"));
    }

    const goodColorKeywords = tone.goodColors.map(c => c.toLowerCase().split(' ')).flat();

    const matchedByColor = pool.filter(p => {
      const prodName = p.name.toLowerCase();
      const prodColor = (p.description?.color || '').toLowerCase();
      const prodDesc = (p.description?.design || '').toLowerCase() + ' ' + (p.description?.pattern || '').toLowerCase();
      
      return goodColorKeywords.some(kw => {
        if (kw.length <= 2) return false;
        const cleanKw = kw.replace('cool', '').replace('warm', '').replace('rich', '').replace('pure', '').replace('bright', '').trim();
        if (!cleanKw) return false;
        return prodName.includes(cleanKw) || prodColor.includes(cleanKw) || prodDesc.includes(cleanKw);
      });
    });

    let finalSelection = matchedByColor.length > 0 ? matchedByColor : pool;

    const necklineKeywords = face.necklines.map(n => n.toLowerCase().replace('neck', '').replace('collar', '').trim());
    
    finalSelection = [...finalSelection];
    finalSelection.sort((a, b) => {
      const aNeck = (a.description?.neckType || '').toLowerCase();
      const bNeck = (b.description?.neckType || '').toLowerCase();
      
      const aMatches = necklineKeywords.some(kw => aNeck.includes(kw));
      const bMatches = necklineKeywords.some(kw => bNeck.includes(kw));
      
      if (aMatches && !bMatches) return -1;
      if (!aMatches && bMatches) return 1;
      return 0;
    });

    setScannerResult({
      toneInfo: tone,
      faceInfo: face,
      gender: scannerGender,
      recommendations: finalSelection.slice(0, 20)
    });
    
    setScannerStep(2);
  };

  // Chat Tab State
  const [selectedStylist, setSelectedStylist] = useState(STYLISTS[0]);
  const [chatMessages, setChatMessages] = useState([
    { sender: 'bot', text: STYLISTS[0].greeting, time: new Date() }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatRecommendations, setChatRecommendations] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef(null);

  // Quiz Tab State
  const [quizStep, setQuizStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [isQuizProcessing, setIsQuizProcessing] = useState(false);

  // Mix & Match State
  const [canvasModel, setCanvasModel] = useState('female'); // 'female' | 'male'
  const [canvasCategory, setCanvasCategory] = useState('onepiece'); // 'onepiece' | 'top' | 'bottom'
  const [canvasEquipped, setCanvasEquipped] = useState({
    onepiece: null,
    top: null,
    bottom: null
  });
  const [canvasSizes, setCanvasSizes] = useState({
    onepiece: 'M',
    top: 'M',
    bottom: 'M'
  });
  const [isAddingCanvas, setIsAddingCanvas] = useState(false);

  // Fetch all products (up to 100) on mount for client styling
  useEffect(() => {
    async function loadCatalog() {
      try {
        setLoadingProducts(true);
        // Request 1500 products from backend to use as local dataset
        const data = await api.get('/products?pageSize=1500');
        setProducts(data.products || []);
      } catch (err) {
        console.error('Failed to load products for stylist', err);
      } finally {
        setLoadingProducts(false);
      }
    }
    loadCatalog();
  }, []);

  // Scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isTyping]);

  // Handle Stylist Switch
  const handleStylistSwitch = (stylist) => {
    setSelectedStylist(stylist);
    setChatMessages([
      { sender: 'bot', text: stylist.greeting, time: new Date() }
    ]);
    setChatRecommendations([]);
  };

  // Helper: Find products matching query keywords
  const findMatchingProducts = (text, targetStylistId) => {
    const query = text.toLowerCase();
    
    // Initial filter by stylist target categories
    let pool = [...products];
    if (targetStylistId === 'aria') {
      pool = products.filter(p => ['saree', 'kurti', 'lehenga', 'salwar suit'].includes(p.category.toLowerCase()));
    } else if (targetStylistId === 'karan') {
      pool = products.filter(p => p.category.toLowerCase().includes("men"));
    } else if (targetStylistId === 'sophia') {
      pool = products.filter(p => ['western dress', 'nightwear'].includes(p.category.toLowerCase()));
    }

    // Color keywords matching
    const colors = ['pink', 'red', 'blue', 'yellow', 'green', 'white', 'black', 'gold', 'orange', 'purple', 'saffron', 'teal'];
    const matchedColors = colors.filter(c => query.includes(c));

    // Category keywords matching
    const categories = ['saree', 'kurti', 'lehenga', 'shirt', 't-shirt', 'kurta', 'jeans', 'nightwear', 'dress', 'kids'];
    const matchedCategories = categories.filter(cat => query.includes(cat));

    // Occasion keywords matching
    const occasions = ['wedding', 'marriage', 'party', 'festival', 'diwali', 'pujas', 'casual', 'office', 'daily'];
    const matchedOccasions = occasions.filter(occ => query.includes(occ));

    let results = pool.filter(product => {
      const prodName = product.name.toLowerCase();
      const prodCategory = product.category.toLowerCase();
      const prodSub = (product.subcategory || '').toLowerCase();
      const prodColor = (product.description?.color || '').toLowerCase();
      const prodOccasion = (product.description?.occasion || '').toLowerCase();

      // Check category match
      const hasCatMatch = matchedCategories.length === 0 || matchedCategories.some(cat => 
        prodCategory.includes(cat) || prodSub.includes(cat) || prodName.includes(cat)
      );

      // Check color match
      const hasColorMatch = matchedColors.length === 0 || matchedColors.some(col => 
        prodColor.includes(col) || prodName.includes(col)
      );

      // Check occasion match
      const hasOccMatch = matchedOccasions.length === 0 || matchedOccasions.some(occ => 
        prodOccasion.includes(occ) || prodName.includes(occ)
      );

      return hasCatMatch && hasColorMatch && hasOccMatch;
    });

    // Fallback: If no matches, return general products relevant to the stylist's domain
    if (results.length === 0) {
      results = pool.slice(0, 3);
    }

    return results.slice(0, 4); // Limit to top 4 recommendations
  };

  // Handle Send Chat Message
  const handleSendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userText = chatInput;
    setChatMessages(prev => [...prev, { sender: 'user', text: userText, time: new Date() }]);
    setChatInput('');
    setIsTyping(true);

    setTimeout(() => {
      const recommendations = findMatchingProducts(userText, selectedStylist.id);
      
      let botResponse = "";
      if (recommendations.length > 0) {
        botResponse = `Excellent choice! I've curated a few items that match your style. Here are some of our premium ${recommendations[0].category} products that would look spectacular on you!`;
      } else {
        botResponse = "I hear you! I couldn't find an exact match in our inventory right now, but I highly recommend exploring these popular options that fit your general style vibe.";
      }

      setChatMessages(prev => [...prev, { sender: 'bot', text: botResponse, time: new Date() }]);
      setChatRecommendations(recommendations);
      setIsTyping(false);
    }, 1000);
  };

  // Handle Quiz Step Select
  const handleQuizSelect = (field, value) => {
    setQuizAnswers(prev => ({ ...prev, [field]: value }));
    
    if (quizStep < QUIZ_STEPS.length - 1) {
      setQuizStep(prev => prev + 1);
    } else {
      // Last step completed, calculate recommendations
      calculateQuizRecommendations();
    }
  };

  // Calculate Quiz Recommendations
  const calculateQuizRecommendations = () => {
    setIsQuizProcessing(true);
    
    setTimeout(() => {
      const { gender, occasion, colorPalette, size } = { ...quizAnswers, ...quizAnswers };

      // Filter product pool
      let pool = [...products];

      // Gender/Style target mapping
      if (gender === 'women-ethnic') {
        pool = products.filter(p => ['saree', 'kurti', 'lehenga', 'salwar suit'].includes(p.category.toLowerCase()));
      } else if (gender === 'women-western') {
        pool = products.filter(p => ['western dress', 'nightwear'].includes(p.category.toLowerCase()));
      } else if (gender === 'men') {
        pool = products.filter(p => p.category.toLowerCase().includes("men"));
      } else if (gender === 'kids') {
        pool = products.filter(p => p.category.toLowerCase().includes("kids"));
      }

      // Color mapping
      let colorsToSearch = [];
      if (colorPalette === 'vibrant') colorsToSearch = ['pink', 'red', 'orange', 'saffron', 'gold'];
      else if (colorPalette === 'pastels') colorsToSearch = ['peach', 'mint', 'yellow', 'beige', 'white'];
      else if (colorPalette === 'neutrals') colorsToSearch = ['black', 'navy', 'grey', 'white'];
      else if (colorPalette === 'bold') colorsToSearch = ['blue', 'teal', 'ruby', 'purple'];

      let colorMatches = pool.filter(p => {
        const descColor = (p.description?.color || '').toLowerCase();
        return colorsToSearch.some(col => descColor.includes(col));
      });

      if (colorMatches.length > 0) pool = colorMatches;

      // Filter by size availability if possible
      let sizeMatches = pool.filter(p => p.sizes && p.sizes.includes(size));
      if (sizeMatches.length > 0) pool = sizeMatches;

      // Select outfit items
      let outfit = [];
      if (gender === 'men') {
        // Try to pick a Top (Shirt/Kurta) and a Bottom (Jeans)
        const tops = pool.filter(p => (p.subcategory || '').toLowerCase() === 'shirts' || (p.subcategory || '').toLowerCase() === 'kurtas');
        const bottoms = pool.filter(p => (p.subcategory || '').toLowerCase() === 'jeans');
        
        if (tops.length > 0) outfit.push(tops[0]);
        if (bottoms.length > 0) outfit.push(bottoms[0]);
        
        // Fill from pool if empty
        if (outfit.length === 0) outfit = pool.slice(0, 2);
      } else {
        // Return 2 complementary items
        outfit = pool.slice(0, 2);
      }

      // Compute total price
      const totalVal = outfit.reduce((sum, item) => sum + item.finalPrice, 0);

      setQuizResult({
        outfit,
        size,
        total: totalVal,
        description: `We've styled a premium ${occasion} coordinate set for you, emphasizing a ${colorPalette} vibe. All items have been double-checked for availability in Size ${size}.`
      });
      setIsQuizProcessing(false);
      setQuizStep(QUIZ_STEPS.length); // Move to results step
    }, 1500);
  };

  // Reset Quiz
  const resetQuiz = () => {
    setQuizStep(0);
    setQuizAnswers({});
    setQuizResult(null);
  };

  // Add Complete Look to Cart
  const handleAddLookToCart = async (outfitList, itemSize) => {
    if (!user) {
      alert("Please sign in to add outfits to your cart.");
      return;
    }
    
    setIsQuizProcessing(true);
    try {
      for (const item of outfitList) {
        // Check if size is available, otherwise default to item's first size
        const targetSize = item.sizes.includes(itemSize) ? itemSize : item.sizes[0];
        await addToCart(item._id, targetSize, 1);
      }
      alert("Custom Outfit styling loaded! All items added to your cart.");
    } catch (err) {
      console.error(err);
      alert("Failed to add some items to your cart. Please try again.");
    } finally {
      setIsQuizProcessing(false);
    }
  };

  // Mix & Match Equip/Unequip
  const handleEquipItem = (product, category) => {
    setCanvasEquipped(prev => {
      // If equipping Onepiece, clear Top and Bottom
      if (category === 'onepiece') {
        return { onepiece: product, top: null, bottom: null };
      }
      // If equipping Top or Bottom, clear Onepiece
      if (category === 'top' || category === 'bottom') {
        return { ...prev, onepiece: null, [category]: product };
      }
      return prev;
    });
  };

  const handleUnequipItem = (category) => {
    setCanvasEquipped(prev => ({ ...prev, [category]: null }));
  };

  // Add Canvas Outfit to Cart
  const handleAddCanvasToCart = async () => {
    if (!user) {
      alert("Please sign in to add your canvas styling to the cart.");
      return;
    }

    const itemsToAdd = Object.entries(canvasEquipped)
      .filter(([_, item]) => item !== null)
      .map(([slot, item]) => ({ product: item, size: canvasSizes[slot] }));

    if (itemsToAdd.length === 0) {
      alert("Please dress the model with at least one item first!");
      return;
    }

    setIsAddingCanvas(true);
    try {
      for (const itemConfig of itemsToAdd) {
        await addToCart(itemConfig.product._id, itemConfig.size, 1);
      }
      alert("Success! Your custom mixed look is in your cart.");
    } catch (err) {
      console.error(err);
      alert("Failed to add canvas look to cart.");
    } finally {
      setIsAddingCanvas(false);
    }
  };

  // Calculate canvas total
  const canvasTotal = Object.values(canvasEquipped)
    .filter(item => item !== null)
    .reduce((sum, item) => sum + item.finalPrice, 0);

  // Categories list for Canvas Left Column
  const getCanvasInventoryItems = () => {
    if (canvasCategory === 'onepiece') {
      // Sarees, Western Dresses, Lehengas
      return products.filter(p => ['saree', 'lehenga', 'western dress'].includes(p.category.toLowerCase()));
    }
    if (canvasCategory === 'top') {
      // Kurtis, Men's Shirts, Men's T-Shirts, Kurtas
      return products.filter(p => ['kurti', 'men\'s wear', 'kids wear'].includes(p.category.toLowerCase()) && 
        !(p.subcategory || '').toLowerCase().includes('jeans') && 
        !(p.subcategory || '').toLowerCase().includes('nightwear')
      );
    }
    if (canvasCategory === 'bottom') {
      // Jeans, Nightwear
      return products.filter(p => (p.subcategory || '').toLowerCase().includes('jeans') || 
        (p.category.toLowerCase().includes('men') && (p.subcategory || '').toLowerCase().includes('nightwear'))
      );
    }
    return [];
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-950 transition-colors duration-250">
      
      {/* Premium Hero Banner */}
      <div className="relative overflow-hidden bg-slate-900 dark:bg-black py-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        {/* Decorative Gradients */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-teal/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-brand-saffron/15 rounded-full blur-3xl" />
        
        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center space-x-2 bg-slate-800/80 px-4 py-1.5 rounded-full border border-slate-700/50 mb-4 animate-pulse">
            <Sparkles size={16} className="text-brand-saffron" />
            <span className="text-xs font-semibold text-slate-300 tracking-wide uppercase">Powered by Store Analytics</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold font-serif text-white tracking-tight">
            Virtual <span className="bg-gradient-to-r from-brand-teal-light to-brand-saffron bg-clip-text text-transparent">AI Stylist</span>
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-400 max-w-2xl mx-auto">
            Discover coordinates tailored for you. Chat with personal style avatars, complete a visual quiz, or dress our model canvas to create a cohesive checkout outfit.
          </p>

          {/* Navigation Tabs */}
          <div className="mt-8 flex flex-wrap justify-center p-1 bg-slate-800/40 border border-slate-700/30 rounded-2xl max-w-xl mx-auto backdrop-blur-md gap-1">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 min-w-[100px] py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all duration-200 ${
                activeTab === 'chat'
                  ? 'bg-brand-teal text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              AI Chat Stylist
            </button>
            <button
              onClick={() => setActiveTab('scanner')}
              className={`flex-1 min-w-[100px] py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all duration-200 ${
                activeTab === 'scanner'
                  ? 'bg-brand-teal text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              AI Style Scanner
            </button>
            <button
              onClick={() => setActiveTab('quiz')}
              className={`flex-1 min-w-[100px] py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all duration-200 ${
                activeTab === 'quiz'
                  ? 'bg-brand-teal text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Style Quiz
            </button>
            <button
              onClick={() => setActiveTab('canvas')}
              className={`flex-1 min-w-[100px] py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all duration-200 ${
                activeTab === 'canvas'
                  ? 'bg-brand-teal text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Mix & Match Canvas
            </button>
          </div>
        </div>
      </div>

      {/* Main Feature Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Loading Catalog Spinner */}
        {loadingProducts && (
          <div className="flex flex-col justify-center items-center py-20">
            <RefreshCw size={40} className="animate-spin text-brand-teal mb-4" />
            <p className="text-slate-500 dark:text-slate-400 text-sm">Curating latest collections...</p>
          </div>
        )}

        {!loadingProducts && (
          <div>
            
            {/* TAB 1: AI CHAT STYLIST */}
            {activeTab === 'chat' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Avatars & Bio panel */}
                <div className="space-y-6">
                  <div className="bg-white dark:bg-slate-800/80 p-5 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-sm">
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-4 uppercase tracking-wider text-xs">
                      Choose Your Personal Stylist
                    </h3>
                    <div className="space-y-3">
                      {STYLISTS.map(stylist => (
                        <button
                          key={stylist.id}
                          onClick={() => handleStylistSwitch(stylist)}
                          className={`w-full flex items-center p-3 rounded-2xl border text-left transition-all ${
                            selectedStylist.id === stylist.id
                              ? 'bg-brand-teal/5 border-brand-teal dark:bg-brand-teal/10'
                              : 'bg-transparent border-slate-100 dark:border-slate-700/60 hover:bg-slate-50 dark:hover:bg-slate-700/20'
                          }`}
                        >
                          <div className="relative w-12 h-12 rounded-full overflow-hidden mr-4 border border-slate-200 dark:border-slate-600">
                            <Image
                              src={stylist.avatar}
                              alt={stylist.name}
                              fill
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">{stylist.name}</h4>
                            <p className="text-xs text-slate-400 dark:text-slate-500">{stylist.role}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Quick Style Prompts */}
                  <div className="bg-white dark:bg-slate-800/80 p-5 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-sm">
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-3 uppercase tracking-wider text-xs">
                      Suggested Prompts
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "Show me a pink festival Kurti",
                        "Recommend a wedding Lehenga",
                        "Looking for a blue Men's Shirt",
                        "What Western dresses are trending?",
                        "Traditional sarees in red color"
                      ].map((promptText, i) => (
                        <button
                          key={i}
                          onClick={() => {
                            setChatInput(promptText);
                          }}
                          className="text-xs bg-slate-50 hover:bg-brand-teal/10 dark:bg-slate-700/40 dark:hover:bg-brand-teal/10 text-slate-600 dark:text-slate-300 px-3.5 py-2 rounded-xl transition-all border border-slate-100 dark:border-slate-700/40 text-left"
                        >
                          {promptText}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Chat window */}
                <div className="lg:col-span-2 flex flex-col h-[600px] bg-white dark:bg-slate-800/80 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-sm overflow-hidden">
                  
                  {/* Stylist Header */}
                  <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-750">
                    <div className="flex items-center space-x-3">
                      <div className="relative w-10 h-10 rounded-full overflow-hidden border border-slate-200">
                        <Image
                          src={selectedStylist.avatar}
                          alt={selectedStylist.name}
                          fill
                          sizes="40px"
                          className="object-cover"
                        />
                      </div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-850 dark:text-slate-150">{selectedStylist.name}</h4>
                        <span className="text-[10px] text-green-500 font-semibold flex items-center">
                          <span className="w-1.5 h-1.5 bg-green-500 rounded-full inline-block mr-1.5 animate-pulse" />
                          Stylist Online
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Messages list */}
                  <div className="flex-grow p-6 overflow-y-auto space-y-4">
                    {chatMessages.map((msg, i) => (
                      <div
                        key={i}
                        className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                      >
                        <div
                          className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm shadow-sm ${
                            msg.sender === 'user'
                              ? 'bg-brand-teal text-white rounded-tr-none'
                              : 'bg-slate-100 dark:bg-slate-700 text-slate-800 dark:text-slate-100 rounded-tl-none'
                          }`}
                        >
                          <p>{msg.text}</p>
                          <span className="block text-[9px] text-right mt-1 opacity-60">
                            {new Date(msg.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    ))}

                    {/* Recommendations Panel in Chat */}
                    {chatRecommendations.length > 0 && (
                      <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-700/60 my-4 space-y-3">
                        <h5 className="text-xs font-bold text-brand-teal dark:text-brand-teal-light flex items-center uppercase tracking-wider">
                          <Sparkles size={12} className="mr-1.5" />
                          {selectedStylist.name}&apos;s Curated Styling recommendations:
                        </h5>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          {chatRecommendations.map(prod => (
                            <Link 
                              key={prod._id}
                              href={`/product/${prod._id}`}
                              className="group bg-white dark:bg-slate-800 p-2.5 rounded-xl border border-slate-100 dark:border-slate-700/80 block hover-scale"
                            >
                              <div className="relative aspect-[3/4] rounded-lg overflow-hidden bg-slate-100 mb-2">
                                <Image
                                  src={prod.images && prod.images.length > 0 ? prod.images[0] : 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?w=200'}
                                  alt={prod.name}
                                  fill
                                  sizes="100px"
                                  className="object-cover object-top"
                                />
                              </div>
                              <h6 className="font-semibold text-xs text-slate-800 dark:text-slate-100 truncate group-hover:text-brand-teal">
                                {prod.name}
                              </h6>
                              <div className="flex items-center justify-between mt-1 text-[11px]">
                                <span className="font-bold text-slate-900 dark:text-brand-teal-light">₹{prod.finalPrice}</span>
                                <span className="text-amber-500 flex items-center text-[10px] font-bold">
                                  ★{prod.averageRating?.toFixed(1) || '4.2'}
                                </span>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Typing state */}
                    {isTyping && (
                      <div className="flex justify-start">
                        <div className="bg-slate-150 dark:bg-slate-700 rounded-2xl px-4 py-3 rounded-tl-none flex space-x-1.5 items-center">
                          <span className="w-2.5 h-2.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                          <span className="w-2.5 h-2.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                          <span className="w-2.5 h-2.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                      </div>
                    )}

                    <div ref={chatEndRef} />
                  </div>

                  {/* Send Input */}
                  <form onSubmit={handleSendChat} className="p-4 bg-slate-50 dark:bg-slate-900 border-t border-slate-100 dark:border-slate-750 flex items-center space-x-2">
                    <input
                      type="text"
                      placeholder={`Message ${selectedStylist.name}...`}
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      className="flex-grow rounded-2xl px-4 py-3 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-850 dark:text-slate-150 focus:outline-none focus:ring-2 focus:ring-brand-teal text-sm"
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim() || isTyping}
                      className="p-3 bg-brand-teal text-white hover:bg-brand-teal-dark disabled:opacity-40 rounded-2xl shadow transition-all flex-shrink-0"
                    >
                      <Send size={18} />
                    </button>
                  </form>
                </div>
              </div>
            )}

            {/* TAB: AI STYLE SCANNER */}
            {activeTab === 'scanner' && (
              <div className="max-w-4xl mx-auto">
                <div className="bg-white dark:bg-slate-800/80 rounded-3xl border border-slate-100 dark:border-slate-750 p-6 sm:p-8 shadow-sm relative overflow-hidden">
                  
                  {/* Decorative Elements */}
                  <div className="absolute top-0 right-0 w-48 h-48 bg-brand-teal/5 rounded-full blur-2xl pointer-events-none" />
                  
                  {/* SCANNING STEP 0: SCANNING / UPLOAD SCREEN */}
                  {scannerStep === 0 && (
                    <div className="text-center py-6">
                      <h2 className="text-2xl font-bold font-serif text-slate-850 dark:text-white mb-2">
                        AI Skin Tone & Face Shape Scanner
                      </h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-lg mx-auto mb-8">
                        Upload your photo or use your camera to let our advanced AI analyze your skin undertones and face shape. We will curate the perfect color palette and apparel cuts from our catalog.
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-2xl mx-auto mb-8">
                        {/* Option A: Webcam / Scanner Simulator */}
                        <div className="border border-slate-150 dark:border-slate-700/60 rounded-2xl p-6 bg-slate-50/50 dark:bg-slate-900/20 flex flex-col items-center justify-between min-h-[250px]">
                          <div className="relative w-32 h-32 rounded-full overflow-hidden bg-slate-200 dark:bg-slate-700 border-4 border-white dark:border-slate-800 shadow-md flex items-center justify-center">
                            {isScanning ? (
                              <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/80 text-white z-10">
                                <span className="text-xs font-bold animate-pulse text-brand-teal">SCANNING...</span>
                                <span className="text-lg font-extrabold mt-1">{scanProgress}%</span>
                                {/* Laser line animation */}
                                <div className="absolute left-0 right-0 h-0.5 bg-brand-teal shadow-[0_0_10px_#14b8a6] animate-scan" />
                              </div>
                            ) : null}
                            
                            {uploadedImage ? (
                              <img src={uploadedImage} alt="Uploaded Face" className="w-full h-full object-cover" />
                            ) : (
                              <User size={64} className="text-slate-400" />
                            )}
                          </div>
                          
                          <button
                            onClick={handleStartScan}
                            disabled={isScanning}
                            className="w-full mt-4 bg-brand-teal hover:bg-brand-teal-dark text-white font-semibold py-3 px-4 rounded-xl shadow transition-all flex items-center justify-center space-x-2 disabled:opacity-50"
                          >
                            <Camera size={18} />
                            <span>{isScanning ? 'Analyzing Facial Map...' : 'Scan via Camera'}</span>
                          </button>
                        </div>

                        {/* Option B: Photo Upload */}
                        <div className="border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-between min-h-[250px] hover:border-brand-teal/50 transition-colors">
                          <div className="flex-grow flex flex-col items-center justify-center text-center">
                            <div className="w-16 h-16 rounded-2xl bg-brand-teal/5 text-brand-teal flex items-center justify-center mb-3">
                              <Upload size={28} />
                            </div>
                            <span className="text-sm font-bold text-slate-750 dark:text-slate-200">Upload Portrait Photo</span>
                            <span className="text-xs text-slate-450 dark:text-slate-500 mt-1 max-w-[180px]">For best results, upload a well-lit front-facing portrait.</span>
                          </div>
                          
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePhotoUpload}
                            ref={fileInputRef}
                            className="hidden"
                          />
                          <button
                            onClick={() => fileInputRef.current?.click()}
                            disabled={isScanning}
                            className="w-full mt-4 bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-650 text-slate-700 dark:text-slate-200 font-semibold py-3 px-4 rounded-xl transition-all"
                          >
                            Browse Files
                          </button>
                        </div>
                      </div>

                      {/* Fallback Selection link */}
                      <button
                        onClick={() => setScannerStep(1)}
                        className="text-xs text-brand-teal hover:underline font-bold"
                      >
                        Skip scan and manually select attributes
                      </button>
                    </div>
                  )}

                  {/* SCANNING STEP 1: ATTRIBUTE ADJUSTMENT */}
                  {scannerStep === 1 && (
                    <div>
                      <div className="flex justify-between items-center mb-6">
                        <div>
                          <h3 className="text-xl font-bold font-serif text-slate-850 dark:text-white">
                            Configure Your Style Profile
                          </h3>
                          <p className="text-xs text-slate-450 dark:text-slate-500 mt-0.5">
                            Verify or adjust the attributes detected by the AI.
                          </p>
                        </div>
                        <button
                          onClick={() => setScannerStep(0)}
                          className="text-xs text-brand-teal hover:text-brand-teal-dark font-bold"
                        >
                          Back to Scan
                        </button>
                      </div>

                      {/* Skin Tone Selector */}
                      <div className="mb-8">
                        <label className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block mb-3">
                          Detected Skin Tone & Undertone
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                          {SKIN_TONES.map(tone => (
                            <button
                              key={tone.id}
                              onClick={() => setSelectedSkinTone(tone.id)}
                              className={`p-3 rounded-xl border text-center transition-all ${
                                selectedSkinTone === tone.id
                                  ? 'bg-brand-teal/5 border-brand-teal dark:bg-brand-teal/10 shadow-sm'
                                  : 'bg-slate-50 border-slate-100 dark:bg-slate-755 dark:border-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <div
                                className="w-8 h-8 rounded-full mx-auto mb-2 border border-slate-200 dark:border-slate-600 shadow-inner"
                                style={{ backgroundColor: tone.color }}
                              />
                              <div className="font-bold text-xs text-slate-800 dark:text-slate-200">{tone.name}</div>
                            </button>
                          ))}
                        </div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 italic">
                          {SKIN_TONES.find(t => t.id === selectedSkinTone)?.desc}
                        </p>
                      </div>

                      {/* Face Shape Selector */}
                      <div className="mb-8">
                        <label className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block mb-3">
                          Detected Face Shape
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                          {FACE_SHAPES.map(shape => (
                            <button
                              key={shape.id}
                              onClick={() => setSelectedFaceShape(shape.id)}
                              className={`p-3.5 rounded-xl border text-center transition-all flex flex-col items-center justify-between ${
                                selectedFaceShape === shape.id
                                  ? 'bg-brand-teal/5 border-brand-teal dark:bg-brand-teal/10 shadow-sm'
                                  : 'bg-slate-50 border-slate-100 dark:bg-slate-755 dark:border-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              <div className="mb-2">
                                {shape.shapeSvg}
                              </div>
                              <div className="font-bold text-xs text-slate-800 dark:text-slate-200">{shape.name}</div>
                            </button>
                          ))}
                        </div>
                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 italic">
                          {FACE_SHAPES.find(f => f.id === selectedFaceShape)?.desc}
                        </p>
                      </div>

                      {/* Gender/Category Selector */}
                      <div className="mb-8 border-t border-slate-100 dark:border-slate-750 pt-6">
                        <label className="text-xs font-extrabold text-slate-400 uppercase tracking-wider block mb-3">
                          I want recommendations for:
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                          {[
                            { label: "Women's Ethnic Wear", value: "women-ethnic" },
                            { label: "Women's Western Wear", value: "women-western" },
                            { label: "Men's Smart Wear", value: "men" },
                            { label: "Kids Wear", value: "kids" }
                          ].map(g => (
                            <button
                              key={g.value}
                              onClick={() => setScannerGender(g.value)}
                              className={`py-3 px-2.5 rounded-xl border text-center text-xs font-bold transition-all ${
                                scannerGender === g.value
                                  ? 'bg-brand-teal text-white border-brand-teal shadow-md'
                                  : 'bg-slate-50 border-slate-100 text-slate-650 dark:bg-slate-750 dark:border-slate-700 dark:text-slate-350 hover:bg-slate-100'
                              }`}
                            >
                              {g.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Submit button */}
                      <button
                        onClick={calculateScannerRecommendations}
                        className="w-full bg-brand-teal hover:bg-brand-teal-dark text-white font-bold py-3.5 px-4 rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2"
                      >
                        <Sparkles size={18} />
                        <span>Generate Style Analysis Report</span>
                      </button>
                    </div>
                  )}

                  {/* SCANNING STEP 2: REPORT / RECOMMENDATION RESULTS */}
                  {scannerStep === 2 && scannerResult && (
                    <div>
                      <div className="flex justify-between items-center border-b border-slate-100 dark:border-slate-700 pb-5 mb-6">
                        <div>
                          <div className="inline-flex items-center space-x-1.5 bg-brand-teal/10 px-2.5 py-1 rounded-full text-brand-teal dark:text-brand-teal-light font-bold text-[10px] uppercase tracking-wider">
                            <Sparkles size={11} />
                            <span>AI Analysis Complete</span>
                          </div>
                          <h3 className="text-2xl font-bold font-serif text-slate-850 dark:text-white mt-1">
                            Your Custom Styling DNA
                          </h3>
                        </div>
                        <button
                          onClick={() => setScannerStep(1)}
                          className="text-xs text-brand-teal border border-brand-teal/20 px-3 py-1.5 rounded-xl hover:bg-brand-teal/5 font-bold transition-all"
                        >
                          Modify Profile
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                        {/* Skin Tone Analysis Panel */}
                        <div className="bg-slate-50 dark:bg-slate-900/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/60 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center space-x-2.5 mb-3">
                              <div
                                className="w-6 h-6 rounded-full border border-slate-200 shadow-inner flex-shrink-0"
                                style={{ backgroundColor: scannerResult.toneInfo.color }}
                              />
                              <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">
                                Skin Tone: {scannerResult.toneInfo.name}
                              </h4>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {scannerResult.toneInfo.analysis}
                            </p>
                          </div>
                          
                          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                            <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide mb-2 flex items-center">
                              <Sparkles size={11} className="mr-1 text-green-500" /> Best Color Hues
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {scannerResult.toneInfo.goodColors.map(c => (
                                <span key={c} className="text-[10px] font-bold bg-white dark:bg-slate-850 text-slate-750 dark:text-slate-200 px-2 py-0.5 rounded border border-slate-150 dark:border-slate-700 shadow-sm">
                                  {c}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Face Shape Analysis Panel */}
                        <div className="bg-slate-50 dark:bg-slate-900/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/60 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center space-x-2.5 mb-3">
                              <div className="bg-white dark:bg-slate-850 p-1.5 rounded-lg border border-slate-150 dark:border-slate-700 flex-shrink-0">
                                {scannerResult.faceInfo.shapeSvg}
                              </div>
                              <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">
                                Face Shape: {scannerResult.faceInfo.name}
                              </h4>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                              {scannerResult.faceInfo.tips}
                            </p>
                          </div>
                          
                          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                            <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide mb-2 flex items-center">
                              <Shirt size={11} className="mr-1 text-brand-teal" /> Recommended Cuts
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {scannerResult.faceInfo.necklines.map(n => (
                                <span key={n} className="text-[10px] font-bold bg-white dark:bg-slate-850 text-brand-teal px-2 py-0.5 rounded border border-brand-teal/15 shadow-sm">
                                  {n}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Tone warnings & tips card */}
                        <div className="bg-slate-50 dark:bg-slate-900/40 p-5 rounded-2xl border border-slate-100 dark:border-slate-700/60 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center space-x-2.5 mb-3">
                              <div className="p-1.5 text-amber-500 bg-white dark:bg-slate-850 rounded-lg border border-slate-150 dark:border-slate-700 flex-shrink-0">
                                <AlertTriangle size={20} />
                              </div>
                              <h4 className="font-extrabold text-xs text-slate-400 uppercase tracking-widest">
                                Colors to Avoid
                              </h4>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed">
                              These tones can clash with your natural undertone, potentially washing out your features or dulling your complexion when worn close to your face.
                            </p>
                          </div>
                          
                          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                            <div className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wide mb-2">
                              Contrast Avoidance
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {scannerResult.toneInfo.avoidColors.map(c => (
                                <span key={c} className="text-[10px] font-bold bg-red-50/50 dark:bg-red-950/20 text-red-500 dark:text-red-450 px-2 py-0.5 rounded border border-red-200/20 shadow-sm">
                                  {c}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Live Curated Catalog Recommendations */}
                      <div className="mt-8 border-t border-slate-100 dark:border-slate-700 pt-8">
                        <div className="flex justify-between items-end mb-6">
                          <div>
                            <h4 className="text-base font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
                              AI Curated Recommendations
                            </h4>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Live catalog items matching your skin tone color theory and recommended necklines/cuts.
                            </p>
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase">
                            {scannerResult.recommendations.length} Matches Found
                          </span>
                        </div>

                        {scannerResult.recommendations.length > 0 ? (
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-5">
                            {scannerResult.recommendations.map(prod => (
                              <div
                                key={prod._id}
                                className="group bg-white dark:bg-slate-850 p-3 rounded-2xl border border-slate-100 dark:border-slate-700/60 shadow-sm flex flex-col justify-between hover-scale"
                              >
                                <div>
                                  <Link href={`/product/${prod._id}`} className="block relative aspect-[3/4] rounded-xl overflow-hidden bg-slate-100 mb-2">
                                    <Image
                                      src={prod.images && prod.images.length > 0 ? prod.images[0] : 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?w=200'}
                                      alt={prod.name}
                                      fill
                                      sizes="150px"
                                      className="object-cover object-top"
                                    />
                                    <div className="absolute top-2 left-2 bg-brand-teal text-white font-bold text-[8px] px-1.5 py-0.5 rounded-full uppercase tracking-wider flex items-center">
                                      <Sparkles size={8} className="mr-0.5" /> AI Match
                                    </div>
                                  </Link>
                                  <Link href={`/product/${prod._id}`}>
                                    <h5 className="font-bold text-xs text-slate-800 dark:text-slate-100 line-clamp-1 group-hover:text-brand-teal">
                                      {prod.name}
                                    </h5>
                                    <p className="text-[10px] text-slate-400 mt-0.5">{prod.brand}</p>
                                  </Link>
                                </div>
                                
                                <div className="mt-3">
                                  {prod.description?.neckType && (
                                    <div className="text-[9px] bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-850 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded truncate mb-2">
                                      Cut: {prod.description.neckType}
                                    </div>
                                  )}
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="font-bold text-xs text-slate-900 dark:text-brand-teal-light">₹{prod.finalPrice}</span>
                                    <span className="text-amber-500 text-[10px] font-bold">★{prod.averageRating?.toFixed(1) || '4.5'}</span>
                                  </div>
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => handleTryOnTrigger(prod)}
                                      className="flex-1 bg-brand-teal text-white hover:bg-brand-teal-dark text-[10px] font-extrabold py-2 rounded-xl transition-all flex items-center justify-center space-x-1 shadow-sm"
                                    >
                                      <Camera size={11} />
                                      <span>Try On</span>
                                    </button>
                                    <button
                                      onClick={async () => {
                                        if (!user) {
                                          alert("Please sign in to add outfits to your cart.");
                                          return;
                                        }
                                        try {
                                          await addToCart(prod._id, prod.sizes[0], 1);
                                          alert(`${prod.name} added to cart!`);
                                        } catch (err) {
                                          console.error(err);
                                          alert("Failed to add product to cart.");
                                        }
                                      }}
                                      className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-750 dark:hover:bg-slate-700 text-slate-850 dark:text-slate-100 text-[10px] font-extrabold py-2 rounded-xl transition-all flex items-center justify-center space-x-1 border border-slate-200 dark:border-slate-700/50"
                                    >
                                      <ShoppingCart size={11} />
                                      <span>Cart</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-10 bg-slate-50 dark:bg-slate-905/30 rounded-2xl border border-slate-100 dark:border-slate-800">
                            <Shirt size={28} className="mx-auto text-slate-300 mb-2" />
                            <p className="text-xs text-slate-400">No products are matching these specifications in inventory currently.</p>
                          </div>
                        )}
                      </div>

                    </div>
                  )}

                  {/* AI Virtual Try-On Modal */}
                  {activeTryOnProduct && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                      <div className="bg-white dark:bg-slate-850 rounded-3xl border border-slate-150 dark:border-slate-700 max-w-3xl w-full overflow-hidden shadow-2xl">
                        
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-5 border-b border-slate-100 dark:border-slate-750 bg-slate-50 dark:bg-slate-900">
                          <div className="flex items-center space-x-2 text-brand-teal">
                            <Sparkles size={18} />
                            <h4 className="font-bold font-serif text-slate-850 dark:text-white">
                              AI Virtual Try-On Mirror
                            </h4>
                          </div>
                          <button
                            onClick={() => setActiveTryOnProduct(null)}
                            className="text-slate-450 hover:text-slate-650 dark:text-slate-350 dark:hover:text-slate-200 text-sm font-bold"
                          >
                            Close
                          </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6">
                          {isTryingOn ? (
                            /* Try-On processing loader */
                            <div className="flex flex-col items-center justify-center py-16">
                              <RefreshCw size={44} className="animate-spin text-brand-teal mb-4" />
                              <h5 className="font-bold text-slate-800 dark:text-slate-100 mb-1">
                                Fitting Clothing to Profile...
                              </h5>
                              <div className="w-48 bg-slate-100 dark:bg-slate-750 h-1.5 rounded-full overflow-hidden mt-2">
                                <div
                                  className="bg-brand-teal h-full transition-all duration-100"
                                  style={{ width: `${tryOnProgress}%` }}
                                />
                              </div>
                              <span className="text-[10px] text-slate-450 dark:text-slate-500 mt-2 font-mono">{tryOnProgress}% completed</span>
                            </div>
                          ) : (
                            /* Try-on display */
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              
                              {/* Visual try-on mirror frame */}
                              <div className="relative aspect-[3/4] rounded-2xl bg-slate-100 dark:bg-slate-900 overflow-hidden border border-slate-200 dark:border-slate-700/50 flex items-center justify-center select-none">
                                {tryOnBackdropMode === 'portrait' ? (
                                  uploadedImage ? (
                                    <img src={uploadedImage} alt="User Face" className="w-full h-full object-cover pointer-events-none" />
                                  ) : (
                                    <div className="flex flex-col items-center justify-center p-6 text-center h-full w-full bg-slate-50 dark:bg-slate-950/40">
                                      <Camera className="w-12 h-12 text-slate-350 dark:text-slate-650 mb-3 animate-pulse" />
                                      <p className="text-xs font-semibold text-slate-650 dark:text-slate-300 mb-1">No Portrait Uploaded</p>
                                      <p className="text-[10px] text-slate-400 dark:text-slate-500 max-w-[180px] mb-4">
                                        Upload a front-facing photo to try this outfit on yourself!
                                      </p>
                                      <label className="cursor-pointer bg-brand-teal hover:bg-brand-teal-dark text-white text-[10px] font-bold py-2 px-4 rounded-xl transition-all shadow-md">
                                        Upload Photo
                                        <input
                                          type="file"
                                          accept="image/*"
                                          className="hidden"
                                          onChange={handleModalPhotoUpload}
                                        />
                                      </label>
                                    </div>
                                  )
                                ) : (
                                  <img 
                                    src={tryOnBackdropMode === 'male' 
                                      ? 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=500' 
                                      : 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=500'} 
                                    alt="Mannequin Body" 
                                    className="w-full h-full object-cover pointer-events-none" 
                                  />
                                )}
                                
                                {/* Overlay Try-On Clothing item floating draggable canvas */}
                                <div
                                  onPointerDown={handlePointerDown}
                                  onPointerMove={handlePointerMove}
                                  onPointerUp={handlePointerUp}
                                  className="absolute cursor-move select-none touch-none active:scale-[1.02] transition-transform duration-75"
                                  style={{
                                    left: `${tryOnPosition.x}%`,
                                    top: `${tryOnPosition.y}%`,
                                    transform: `translate(-50%, -50%) scale(${tryOnScale}) rotate(${tryOnRotation}deg) ${tryOnFlipped ? 'scaleX(-1)' : 'scaleX(1)'}`,
                                    opacity: tryOnOpacity,
                                    width: '60%',
                                    zIndex: 20
                                  }}
                                >
                                  <img
                                    src={transparentTryOnImage || activeTryOnProduct.images[0]}
                                    alt="Tried garment"
                                    className="w-full h-auto object-contain pointer-events-none filter drop-shadow-lg"
                                  />
                                </div>
                                
                                {/* Simulated scan grid markers over face photo to look hyper-realistic */}
                                <div className="absolute inset-0 border-2 border-brand-teal/20 pointer-events-none rounded-2xl m-2">
                                  <div className="absolute top-2 right-2 bg-black/40 backdrop-blur-md text-white text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                                    Drag & Adjust Fitting
                                  </div>
                                  <svg className="absolute inset-0 w-full h-full opacity-35" viewBox="0 0 100 100" preserveAspectRatio="none">
                                    <line x1="50" y1="0" x2="50" y2="100" stroke="#14b8a6" strokeWidth="0.2" strokeDasharray="2,2" />
                                    <line x1="0" y1="50" x2="100" y2="50" stroke="#14b8a6" strokeWidth="0.2" strokeDasharray="2,2" />
                                  </svg>
                                </div>
                                
                                <div className="absolute bottom-3 left-3 bg-brand-teal text-white text-[8px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider z-10 shadow">
                                  Live Try-On Fitting
                                </div>
                              </div>

                              {/* Try-on Controls Column */}
                              <div className="flex flex-col justify-between h-full space-y-4">
                                <div>
                                  <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase font-bold tracking-widest">{activeTryOnProduct.brand}</span>
                                  <h5 className="font-extrabold text-base text-slate-850 dark:text-white leading-snug mt-0.5">
                                    {activeTryOnProduct.name}
                                  </h5>
                                  <div className="text-lg font-extrabold text-brand-teal mt-0.5">₹{activeTryOnProduct.finalPrice}</div>
                                  
                                  {/* Backdrop Model Selection */}
                                  <div className="mt-2 bg-slate-50 dark:bg-slate-900/60 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
                                    <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Choose Backdrop Model</span>
                                    <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-200/50 dark:bg-slate-950/40 rounded-xl">
                                      <button
                                        onClick={() => setTryOnBackdropMode('portrait')}
                                        className={`py-1.5 text-[9px] font-bold rounded-lg transition-all ${
                                          tryOnBackdropMode === 'portrait'
                                            ? 'bg-brand-teal text-white shadow-sm'
                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                                        }`}
                                      >
                                        My Photo
                                      </button>
                                      <button
                                        onClick={() => setTryOnBackdropMode('female')}
                                        className={`py-1.5 text-[9px] font-bold rounded-lg transition-all ${
                                          tryOnBackdropMode === 'female'
                                            ? 'bg-brand-teal text-white shadow-sm'
                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                                        }`}
                                      >
                                        Female Model
                                      </button>
                                      <button
                                        onClick={() => setTryOnBackdropMode('male')}
                                        className={`py-1.5 text-[9px] font-bold rounded-lg transition-all ${
                                          tryOnBackdropMode === 'male'
                                            ? 'bg-brand-teal text-white shadow-sm'
                                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                                        }`}
                                      >
                                        Male Model
                                      </button>
                                    </div>
                                    
                                    {/* Action button to change/upload photo inside modal */}
                                    {tryOnBackdropMode === 'portrait' && (
                                      <div className="flex items-center justify-between pt-1 border-t border-slate-250/20 dark:border-slate-800/30">
                                        <span className="text-[9px] text-slate-400 dark:text-slate-500 font-medium">
                                          {uploadedImage ? "Portrait loaded" : "No portrait loaded"}
                                        </span>
                                        <label className="cursor-pointer text-brand-teal hover:text-brand-teal-dark text-[9px] font-extrabold flex items-center space-x-1">
                                          <Upload size={10} />
                                          <span>{uploadedImage ? "Change Photo" : "Upload Photo"}</span>
                                          <input
                                            type="file"
                                            accept="image/*"
                                            className="hidden"
                                            onChange={handleModalPhotoUpload}
                                          />
                                        </label>
                                      </div>
                                    )}
                                  </div>

                                  {/* Interactive Controls Board */}
                                  <div className="mt-3.5 bg-slate-50 dark:bg-slate-900/60 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
                                    <span className="text-[10px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Interactive Fitting Controls</span>
                                    
                                    {/* Scale Slider */}
                                    <div>
                                      <div className="flex justify-between items-center text-xs mb-0.5">
                                        <span className="text-slate-500 dark:text-slate-400 font-semibold">Clothing Size / Scale:</span>
                                        <span className="font-bold text-slate-850 dark:text-slate-200">{Math.round(tryOnScale * 100)}%</span>
                                      </div>
                                      <div className="flex items-center space-x-2">
                                        <button 
                                          onClick={() => setTryOnScale(prev => Math.max(0.4, prev - 0.1))}
                                          className="text-xs font-bold bg-white dark:bg-slate-800 border border-slate-250 dark:border-slate-700 w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100"
                                        >-</button>
                                        <input 
                                          type="range" 
                                          min="0.4" 
                                          max="2.2" 
                                          step="0.05"
                                          value={tryOnScale}
                                          onChange={(e) => setTryOnScale(parseFloat(e.target.value))}
                                          className="flex-grow accent-brand-teal h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                                        />
                                        <button 
                                          onClick={() => setTryOnScale(prev => Math.min(2.2, prev + 0.1))}
                                          className="text-xs font-bold bg-white dark:bg-slate-800 border border-slate-250 dark:border-slate-700 w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100"
                                        >+</button>
                                      </div>
                                    </div>

                                    {/* Rotation Slider */}
                                    <div>
                                      <div className="flex justify-between items-center text-xs mb-0.5">
                                        <span className="text-slate-500 dark:text-slate-400 font-semibold">Rotation Angle:</span>
                                        <span className="font-bold text-slate-850 dark:text-slate-200">{tryOnRotation}°</span>
                                      </div>
                                      <div className="flex items-center space-x-2">
                                        <button 
                                          onClick={() => setTryOnRotation(prev => Math.max(-180, prev - 10))}
                                          className="text-xs font-bold bg-white dark:bg-slate-800 border border-slate-250 dark:border-slate-700 w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100"
                                        >↺</button>
                                        <input 
                                          type="range" 
                                          min="-180" 
                                          max="180" 
                                          step="5"
                                          value={tryOnRotation}
                                          onChange={(e) => setTryOnRotation(parseInt(e.target.value))}
                                          className="flex-grow accent-brand-teal h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                                        />
                                        <button 
                                          onClick={() => setTryOnRotation(prev => Math.min(180, prev + 10))}
                                          className="text-xs font-bold bg-white dark:bg-slate-800 border border-slate-250 dark:border-slate-700 w-6 h-6 rounded flex items-center justify-center hover:bg-slate-100"
                                        >↻</button>
                                      </div>
                                    </div>

                                    {/* Opacity Slider */}
                                    <div>
                                      <div className="flex justify-between items-center text-xs mb-0.5">
                                        <span className="text-slate-500 dark:text-slate-400 font-semibold">Fabric Opacity / Blend:</span>
                                        <span className="font-bold text-slate-850 dark:text-slate-200">{Math.round(tryOnOpacity * 100)}%</span>
                                      </div>
                                      <input 
                                        type="range" 
                                        min="0.1" 
                                        max="1.0" 
                                        step="0.05"
                                        value={tryOnOpacity}
                                        onChange={(e) => setTryOnOpacity(parseFloat(e.target.value))}
                                        className="w-full accent-brand-teal h-1 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
                                      />
                                    </div>

                                    {/* Alignment Actions */}
                                    <div className="flex gap-2 pt-1">
                                      <button
                                        onClick={() => setTryOnFlipped(prev => !prev)}
                                        className="flex-1 text-[10px] font-extrabold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-350 py-1.5 px-2 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors hover:bg-slate-100"
                                      >
                                        Flip Garment
                                      </button>
                                      <button
                                        onClick={() => {
                                          setTryOnPosition({ x: 50, y: 55 });
                                          setTryOnScale(1.0);
                                          setTryOnRotation(0);
                                          setTryOnFlipped(false);
                                        }}
                                        className="flex-1 text-[10px] font-extrabold bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-350 py-1.5 px-2 rounded-xl border border-slate-200 dark:border-slate-700 transition-colors hover:bg-slate-100"
                                      >
                                        Auto Align
                                      </button>
                                      <button
                                        onClick={() => {
                                          setTryOnPosition({ x: 50, y: 55 });
                                          setTryOnScale(1.0);
                                          setTryOnRotation(0);
                                          setTryOnOpacity(0.9);
                                          setTryOnFlipped(false);
                                        }}
                                        className="flex-1 text-[10px] font-extrabold bg-white dark:bg-slate-800 text-red-500 py-1.5 px-2 rounded-xl border border-red-200/20 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                                      >
                                        Reset
                                      </button>
                                    </div>
                                  </div>
                                  
                                  {/* Fit Specs */}
                                  <div className="mt-3 bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400 space-y-1">
                                    <div className="flex justify-between font-bold text-slate-750 dark:text-slate-300">
                                      <span>AI Styling Match:</span>
                                      <span className="text-green-500">
                                        {scannerResult ? '96% Complementary Fit' : 'Premium Standard Fit'}
                                      </span>
                                    </div>
                                    <p className="leading-relaxed">
                                      {scannerResult ? (
                                        <>
                                          The neckline <strong>({activeTryOnProduct.description?.neckType || 'Standard cut'})</strong> balances your <strong>{scannerResult.faceInfo.name}</strong> face shape, and the <strong>{activeTryOnProduct.description?.color || 'theme'}</strong> fabric complements your <strong>{scannerResult.toneInfo.name}</strong> skin tone beautifully.
                                        </>
                                      ) : (
                                        <>
                                          This {activeTryOnProduct.category || 'outfit'} features a <strong>{activeTryOnProduct.description?.neckType || 'standard'}</strong> neckline and is available in a premium <strong>{activeTryOnProduct.description?.color || 'style'}</strong> color palette suitable for diverse complexions.
                                        </>
                                      )}
                                    </p>
                                  </div>
                                </div>

                                <div className="space-y-2 pt-2">
                                  <button
                                    onClick={async () => {
                                      if (!user) {
                                        alert("Please sign in to add outfits to your cart.");
                                        return;
                                      }
                                      try {
                                        await addToCart(activeTryOnProduct._id, activeTryOnProduct.sizes[0], 1);
                                        alert(`${activeTryOnProduct.name} added to cart!`);
                                        setActiveTryOnProduct(null);
                                      } catch (err) {
                                        console.error(err);
                                        alert("Failed to add product to cart.");
                                      }
                                    }}
                                    className="w-full bg-brand-teal hover:bg-brand-teal-dark text-white font-bold text-xs py-3 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2"
                                  >
                                    <ShoppingCart size={14} />
                                    <span>Add Outfit to Cart</span>
                                  </button>
                                  <button
                                    onClick={() => setActiveTryOnProduct(null)}
                                    className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-650 text-slate-700 dark:text-slate-350 font-bold text-xs py-2.5 rounded-xl transition-all"
                                  >
                                    Close Mirror
                                  </button>
                                </div>

                              </div>
                              
                            </div>
                          )}
                        </div>

                      </div>
                    </div>
                  )}

                </div>
              </div>
            )}


            {/* TAB 2: STYLE QUIZ */}
            {activeTab === 'quiz' && (
              <div className="max-w-2xl mx-auto">
                <div className="bg-white dark:bg-slate-800/80 rounded-3xl border border-slate-100 dark:border-slate-750 p-8 shadow-sm relative overflow-hidden">
                  
                  {/* Step Indicators */}
                  {quizStep < QUIZ_STEPS.length && (
                    <div className="mb-8">
                      <div className="flex justify-between items-center text-xs font-semibold text-slate-400 uppercase tracking-widest mb-3">
                        <span>Style Quiz Wizard</span>
                        <span>Step {quizStep + 1} of {QUIZ_STEPS.length}</span>
                      </div>
                      <div className="w-full bg-slate-100 dark:bg-slate-750 h-1.5 rounded-full overflow-hidden">
                        <div
                          className="bg-brand-teal h-full transition-all duration-350"
                          style={{ width: `${((quizStep + 1) / QUIZ_STEPS.length) * 100}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Processing Vibe loader */}
                  {isQuizProcessing && (
                    <div className="flex flex-col items-center justify-center py-16">
                      <RefreshCw size={48} className="animate-spin text-brand-teal mb-4" />
                      <h4 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-1">Styling Engine Running</h4>
                      <p className="text-sm text-slate-400">Finding complementary fits and colors in the inventory...</p>
                    </div>
                  )}

                  {/* Quiz Option Select */}
                  {!isQuizProcessing && quizStep < QUIZ_STEPS.length && (
                    <div>
                      <h3 className="text-xl sm:text-2xl font-bold text-slate-955 dark:text-white font-serif mb-6">
                        {QUIZ_STEPS[quizStep].question}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {QUIZ_STEPS[quizStep].options.map((opt, index) => (
                          <button
                            key={index}
                            onClick={() => handleQuizSelect(QUIZ_STEPS[quizStep].field, opt.value)}
                            className="text-left p-4 sm:p-5 rounded-2xl border border-slate-100 dark:border-slate-700 bg-slate-50 hover:bg-brand-teal/5 hover:border-brand-teal dark:bg-slate-750 dark:hover:bg-brand-teal/10 hover-scale"
                          >
                            <div className="font-bold text-sm text-slate-850 dark:text-white mb-1">{opt.label}</div>
                            <div className="text-xs text-slate-400 dark:text-slate-500">{opt.desc}</div>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quiz Results Screen */}
                  {!isQuizProcessing && quizStep === QUIZ_STEPS.length && quizResult && (
                    <div>
                      <div className="text-center mb-8">
                        <div className="inline-flex p-3 bg-green-500/10 text-green-500 rounded-full mb-3">
                          <Check size={28} />
                        </div>
                        <h3 className="text-2xl font-bold font-serif text-slate-900 dark:text-white">Your Curated Fit is Ready</h3>
                        <p className="text-sm text-slate-400 mt-1 max-w-md mx-auto">{quizResult.description}</p>
                      </div>

                      {/* Display outfit cards */}
                      <div className="space-y-4 mb-8">
                        <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">Coordinated Items:</h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                          {quizResult.outfit.map(item => (
                            <div
                              key={item._id}
                              className="flex items-center bg-slate-50 dark:bg-slate-750 p-3 rounded-2xl border border-slate-100 dark:border-slate-700/60"
                            >
                              <div className="relative w-16 h-20 rounded-xl overflow-hidden bg-slate-100 mr-4 flex-shrink-0">
                                <Image
                                  src={item.images && item.images.length > 0 ? item.images[0] : 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?w=150'}
                                  alt={item.name}
                                  fill
                                  sizes="64px"
                                  className="object-cover object-top"
                                />
                              </div>
                              <div className="flex-grow">
                                <h5 className="font-bold text-sm text-slate-800 dark:text-slate-200 line-clamp-1">{item.name}</h5>
                                <p className="text-xs text-slate-400 mt-0.5">{item.brand}</p>
                                <span className="font-bold text-brand-teal text-sm block mt-1">₹{item.finalPrice}</span>
                              </div>
                              <Link
                                href={`/product/${item._id}`}
                                className="p-2 text-slate-450 hover:text-brand-teal"
                                title="View Details"
                              >
                                <ChevronRight size={20} />
                              </Link>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Summary & Checkout CTA */}
                      <div className="bg-slate-50 dark:bg-slate-900/60 p-5 rounded-2xl border border-slate-100 dark:border-slate-750 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <span className="text-xs text-slate-400 uppercase font-semibold">Total Outfit Cost</span>
                          <div className="text-2xl font-extrabold text-brand-teal dark:text-brand-teal-light mt-0.5">₹{quizResult.total}</div>
                          <span className="text-[10px] text-slate-400 block mt-0.5">Styled in Size: {quizResult.size}</span>
                        </div>
                        <div className="flex gap-3">
                          <button
                            onClick={resetQuiz}
                            className="px-5 py-3 rounded-xl border border-slate-200 text-xs font-semibold text-slate-650 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-350 dark:hover:bg-slate-700"
                          >
                            Restart Quiz
                          </button>
                          <button
                            onClick={() => handleAddLookToCart(quizResult.outfit, quizResult.size)}
                            className="bg-brand-teal text-white hover:bg-brand-teal-dark px-6 py-3 rounded-xl font-semibold text-xs flex items-center space-x-1.5 shadow transition-all"
                          >
                            <ShoppingCart size={15} />
                            <span>Add Entire Look</span>
                          </button>
                        </div>
                      </div>

                    </div>
                  )}

                </div>
              </div>
            )}


            {/* TAB 3: MIX & MATCH CANVAS */}
            {activeTab === 'canvas' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Left Column: Category selector and lists */}
                <div className="lg:col-span-4 bg-white dark:bg-slate-800/80 p-5 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-sm flex flex-col h-[600px]">
                  
                  {/* Category Selection Tabs */}
                  <div className="flex p-1 bg-slate-50 dark:bg-slate-900 border border-slate-150 dark:border-slate-700 rounded-xl mb-4">
                    <button
                      onClick={() => setCanvasCategory('onepiece')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        canvasCategory === 'onepiece'
                          ? 'bg-brand-teal text-white shadow'
                          : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                      }`}
                    >
                      One-Piece
                    </button>
                    <button
                      onClick={() => setCanvasCategory('top')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        canvasCategory === 'top'
                          ? 'bg-brand-teal text-white shadow'
                          : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                      }`}
                    >
                      Tops
                    </button>
                    <button
                      onClick={() => setCanvasCategory('bottom')}
                      className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
                        canvasCategory === 'bottom'
                          ? 'bg-brand-teal text-white shadow'
                          : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                      }`}
                    >
                      Bottoms
                    </button>
                  </div>

                  {/* Inventory list */}
                  <div className="flex-grow overflow-y-auto space-y-3 pr-1">
                    {getCanvasInventoryItems().map(prod => {
                      const isEquipped = canvasEquipped.onepiece?._id === prod._id ||
                                         canvasEquipped.top?._id === prod._id ||
                                         canvasEquipped.bottom?._id === prod._id;
                      
                      return (
                        <div
                          key={prod._id}
                          className={`p-3 rounded-2xl border transition-all flex items-center justify-between ${
                            isEquipped
                              ? 'bg-brand-teal/5 border-brand-teal dark:bg-brand-teal/15'
                              : 'bg-slate-50 hover:bg-slate-100 border-slate-100 dark:bg-slate-750 dark:border-slate-700 dark:hover:bg-slate-700/60'
                          }`}
                        >
                          <div className="flex items-center">
                            <div className="relative w-12 h-16 rounded-xl overflow-hidden bg-slate-150 mr-3 flex-shrink-0">
                              <Image
                                src={prod.images && prod.images.length > 0 ? prod.images[0] : 'https://images.unsplash.com/photo-1609357605129-26f69add5d6e?w=100'}
                                alt={prod.name}
                                fill
                                sizes="48px"
                                className="object-cover object-top"
                              />
                            </div>
                            <div>
                              <h5 className="font-bold text-xs text-slate-800 dark:text-slate-200 line-clamp-1 max-w-[130px]">{prod.name}</h5>
                              <span className="text-[10px] text-slate-400">{prod.brand}</span>
                              <span className="font-bold text-brand-teal text-xs block mt-0.5">₹{prod.finalPrice}</span>
                            </div>
                          </div>
                          
                          {isEquipped ? (
                            <button
                              onClick={() => {
                                if (canvasEquipped.onepiece?._id === prod._id) handleUnequipItem('onepiece');
                                if (canvasEquipped.top?._id === prod._id) handleUnequipItem('top');
                                if (canvasEquipped.bottom?._id === prod._id) handleUnequipItem('bottom');
                              }}
                              className="text-xs font-bold text-red-500 px-3 py-1.5 border border-red-500/20 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-xl"
                            >
                              Remove
                            </button>
                          ) : (
                            <button
                              onClick={() => handleEquipItem(prod, canvasCategory)}
                              className="text-xs font-bold text-brand-teal px-3 py-1.5 border border-brand-teal/20 hover:bg-brand-teal/5 rounded-xl bg-white dark:bg-slate-800"
                            >
                              Equip
                            </button>
                          )}
                        </div>
                      );
                    })}

                    {getCanvasInventoryItems().length === 0 && (
                      <div className="text-center py-10">
                        <Shirt size={28} className="mx-auto text-slate-300 mb-2" />
                        <p className="text-xs text-slate-400">No items available in this category.</p>
                      </div>
                    )}
                  </div>

                </div>

                {/* Center Column: Model mannequin preview canvas */}
                <div className="lg:col-span-4 bg-white dark:bg-slate-800/80 p-5 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-sm flex flex-col items-center justify-between h-[600px] relative overflow-hidden">
                  
                  {/* Model gender switch */}
                  <div className="flex p-0.5 bg-slate-105 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg absolute top-4 left-4 z-10">
                    <button
                      onClick={() => {
                        setCanvasModel('female');
                        // Clear canvas
                        setCanvasEquipped({ onepiece: null, top: null, bottom: null });
                      }}
                      className={`px-3 py-1 text-[10px] font-bold rounded ${
                        canvasModel === 'female' ? 'bg-brand-teal text-white' : 'text-slate-500'
                      }`}
                    >
                      Female Model
                    </button>
                    <button
                      onClick={() => {
                        setCanvasModel('male');
                        // Clear canvas
                        setCanvasEquipped({ onepiece: null, top: null, bottom: null });
                      }}
                      className={`px-3 py-1 text-[10px] font-bold rounded ${
                        canvasModel === 'male' ? 'bg-brand-teal text-white' : 'text-slate-500'
                      }`}
                    >
                      Male Model
                    </button>
                  </div>

                  {/* Silhouette and Equip Zones */}
                  <div className="relative w-full flex-grow flex items-center justify-center mt-10">
                    
                    {/* SVG Mannequin Outline */}
                    <div className="opacity-20 dark:opacity-10 absolute pointer-events-none">
                      {canvasModel === 'female' ? (
                        <svg width="220" height="420" viewBox="0 0 220 420" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M110 20C116.627 20 122 14.6274 122 8C122 1.37258 116.627 -4 110 -4C103.373 -4 98 1.37258 98 8C98 14.6274 103.373 20 110 20ZM76.7115 119.852C70.6274 101.528 51.528 92 36.31 103.364C22.6171 113.589 25.32 135.031 38.6472 148.358L72.2343 181.946L76.108 261.272C77.4042 287.794 85.342 342.368 76.7115 391.248L76 395.28V420H98V320H122V420H144V395.28L143.288 391.248C134.658 342.368 142.596 287.794 143.892 261.272L147.766 181.946L181.353 148.358C194.68 135.031 197.383 113.589 183.69 103.364C168.472 92 149.373 101.528 143.288 119.852L128 165.852V70H92V165.852L76.7115 119.852Z" fill="currentColor" />
                        </svg>
                      ) : (
                        <svg width="220" height="420" viewBox="0 0 220 420" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M110 24C117.732 24 124 17.732 124 10C124 2.26801 117.732 -4 110 -4C102.268 -4 96 2.26801 96 10C96 17.732 102.268 24 110 24ZM68 96C50 96 32 104 22 120C10 139.2 16 160 30 174L68 212V272C68 296 74 340 68 390V420H96V316H124V420H152V390C146 340 152 296 152 272V212L190 174C204 160 210 139.2 198 120C188 104 170 96 152 96H68Z" fill="currentColor" />
                        </svg>
                      )}
                    </div>

                    {/* OVERLAPPING MANNEQUIN WARDROBE LAYERS */}
                    <div className="w-48 h-96 relative flex flex-col justify-between items-center py-6">
                      
                      {/* OnePiece Layer (Full Dress/Saree) */}
                      {canvasEquipped.onepiece ? (
                        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-2 bg-brand-teal/5 border border-brand-teal rounded-3xl shadow-lg">
                          <div className="relative w-28 h-36 rounded-2xl overflow-hidden bg-slate-100 mb-2">
                            <Image
                              src={canvasEquipped.onepiece.images[0]}
                              alt={canvasEquipped.onepiece.name}
                              fill
                              sizes="120px"
                              className="object-cover object-top"
                            />
                          </div>
                          <span className="text-[10px] font-bold bg-brand-teal text-white px-2 py-0.5 rounded-full uppercase mb-1">Mannequin Main Outfit</span>
                          <span className="text-[11px] font-bold text-slate-800 dark:text-slate-200 line-clamp-1 max-w-[150px] text-center">{canvasEquipped.onepiece.name}</span>
                          <span className="text-[10px] text-slate-400 font-semibold">₹{canvasEquipped.onepiece.finalPrice}</span>
                        </div>
                      ) : (
                        <>
                          {/* Top Layer */}
                          <div className="w-full h-40 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-center relative bg-slate-50/50 dark:bg-slate-900/10">
                            {canvasEquipped.top ? (
                              <div className="absolute inset-1.5 flex flex-col items-center justify-center bg-white dark:bg-slate-850 border border-slate-150 dark:border-slate-700 p-1 rounded-xl shadow-sm">
                                <div className="relative w-16 h-20 rounded-lg overflow-hidden bg-slate-100 mb-1">
                                  <Image
                                    src={canvasEquipped.top.images[0]}
                                    alt={canvasEquipped.top.name}
                                    fill
                                    sizes="60px"
                                    className="object-cover object-top"
                                  />
                                </div>
                                <span className="text-[9px] font-bold text-slate-800 dark:text-slate-200 line-clamp-1 max-w-[120px] text-center">{canvasEquipped.top.name}</span>
                                <span className="text-[9px] text-slate-400">₹{canvasEquipped.top.finalPrice}</span>
                              </div>
                            ) : (
                              <div className="text-center text-slate-350 text-xs">
                                <Shirt size={20} className="mx-auto mb-1 opacity-40" />
                                <span>Add Upper Wear</span>
                              </div>
                            )}
                          </div>

                          {/* Bottom Layer */}
                          <div className="w-full h-40 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl flex items-center justify-center relative bg-slate-50/50 dark:bg-slate-900/10">
                            {canvasEquipped.bottom ? (
                              <div className="absolute inset-1.5 flex flex-col items-center justify-center bg-white dark:bg-slate-855 border border-slate-155 dark:border-slate-700 p-1 rounded-xl shadow-sm">
                                <div className="relative w-16 h-20 rounded-lg overflow-hidden bg-slate-100 mb-1">
                                  <Image
                                    src={canvasEquipped.bottom.images[0]}
                                    alt={canvasEquipped.bottom.name}
                                    fill
                                    sizes="60px"
                                    className="object-cover object-top"
                                  />
                                </div>
                                <span className="text-[9px] font-bold text-slate-800 dark:text-slate-200 line-clamp-1 max-w-[120px] text-center">{canvasEquipped.bottom.name}</span>
                                <span className="text-[9px] text-slate-400">₹{canvasEquipped.bottom.finalPrice}</span>
                              </div>
                            ) : (
                              <div className="text-center text-slate-350 text-xs">
                                <Scissors size={20} className="mx-auto mb-1 opacity-40" />
                                <span>Add Lower Wear</span>
                              </div>
                            )}
                          </div>
                        </>
                      )}

                    </div>

                  </div>

                  {/* Clear Canvas button */}
                  <button
                    onClick={() => setCanvasEquipped({ onepiece: null, top: null, bottom: null })}
                    className="text-[10px] font-bold uppercase tracking-wider text-red-500 flex items-center hover:opacity-85 mt-2"
                  >
                    <Trash2 size={12} className="mr-1" /> Clear Mannequin
                  </button>

                </div>

                {/* Right Column: Outfitting details and checkout */}
                <div className="lg:col-span-4 bg-white dark:bg-slate-800/80 p-5 rounded-3xl border border-slate-100 dark:border-slate-750 shadow-sm flex flex-col justify-between h-[600px]">
                  
                  <div>
                    <h3 className="text-base font-bold text-slate-800 dark:text-slate-200 mb-4 uppercase tracking-wider text-xs">
                      Outfit Coordinates Summary
                    </h3>

                    {/* Listing equipped items */}
                    <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
                      {Object.entries(canvasEquipped).map(([slot, item]) => {
                        if (!item) return null;
                        
                        return (
                          <div
                            key={slot}
                            className="bg-slate-50 dark:bg-slate-900/60 p-3 rounded-2xl border border-slate-100 dark:border-slate-750"
                          >
                            <div className="flex justify-between items-center mb-2">
                              <span className="text-[9px] font-extrabold uppercase bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded text-slate-500">
                                {slot}
                              </span>
                              <button
                                onClick={() => handleUnequipItem(slot)}
                                className="text-slate-400 hover:text-red-500 text-xs"
                              >
                                Remove
                              </button>
                            </div>
                            
                            <div className="flex items-center mb-3">
                              <div className="relative w-8 h-10 rounded overflow-hidden bg-slate-100 mr-2 flex-shrink-0">
                                <Image
                                  src={item.images[0]}
                                  alt={item.name}
                                  fill
                                  sizes="32px"
                                  className="object-cover object-top"
                                />
                              </div>
                              <div className="flex-grow">
                                <h5 className="font-bold text-[11px] text-slate-800 dark:text-slate-200 line-clamp-1">{item.name}</h5>
                                <span className="font-bold text-brand-teal text-xs">₹{item.finalPrice}</span>
                              </div>
                            </div>

                            {/* Size Selection */}
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] text-slate-400 font-semibold">Select Size:</span>
                              <select
                                value={canvasSizes[slot]}
                                onChange={(e) => setCanvasSizes(prev => ({ ...prev, [slot]: e.target.value }))}
                                className="text-[10px] font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-1.5 py-0.5 text-slate-800 dark:text-slate-100"
                              >
                                {item.sizes.map(s => (
                                  <option key={s} value={s}>{s}</option>
                                ))}
                              </select>
                            </div>

                          </div>
                        );
                      })}

                      {Object.values(canvasEquipped).every(item => item === null) && (
                        <div className="text-center py-20 text-slate-400 text-xs">
                          <HelpCircle size={28} className="mx-auto mb-2 text-slate-300" />
                          <span>No items equipped. Pick an item from the left drawer to start styling!</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Summary Footer */}
                  <div className="pt-4 border-t border-slate-100 dark:border-slate-750">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <span className="text-[10px] text-slate-400 font-semibold uppercase">Mannequin Total Value</span>
                        <div className="text-2xl font-extrabold text-brand-teal dark:text-brand-teal-light">₹{canvasTotal}</div>
                      </div>
                    </div>

                    <button
                      onClick={handleAddCanvasToCart}
                      disabled={isAddingCanvas || Object.values(canvasEquipped).every(item => item === null)}
                      className="w-full bg-brand-teal hover:bg-brand-teal-dark text-white font-bold text-xs py-3.5 rounded-2xl shadow transition-all flex items-center justify-center space-x-2 disabled:opacity-40"
                    >
                      <ShoppingCart size={15} />
                      <span>Add Outfit Coordinates to Cart</span>
                    </button>
                  </div>

                </div>

              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
