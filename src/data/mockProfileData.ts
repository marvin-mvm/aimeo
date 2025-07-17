import webDevImage from "@/assets/product-web-dev.jpg";
import consultingImage from "@/assets/product-consulting.jpg";

export const mockProducts = [
  { 
    id: 1, 
    title: "Custom Website Development", 
    price: "$2,500", 
    image: webDevImage, 
    description: "Full-stack web applications" 
  },
  { 
    id: 2, 
    title: "React Consulting", 
    price: "$150/hr", 
    image: consultingImage, 
    description: "Expert React consulting services" 
  }
];

export const mockAsks = [
  { 
    id: 1, 
    text: "Looking for a React developer to help with component optimization", 
    image: "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=400&h=300&fit=crop",
    is_active: true,
    category: "Development Help"
  },
  { 
    id: 2, 
    text: "Need advice on scaling a SaaS platform", 
    image: "https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?w=400&h=300&fit=crop",
    is_active: true,
    category: "Business Advice"
  }
];

export const mockOffers = [
  { 
    id: 1, 
    text: "Free 30-minute consultation for startup founders", 
    image: "https://images.unsplash.com/photo-1649972904349-6e44c42644a7?w=400&h=300&fit=crop",
    is_active: true,
    category: "Consultation"
  },
  { 
    id: 2, 
    text: "Open source code review and optimization", 
    image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=400&h=300&fit=crop",
    is_active: true,
    category: "Code Review"
  }
];