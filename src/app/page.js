"use client";

import React, { useState } from "react";
import Image from "next/image";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

const ImageWithLoader = ({ src, alt, className, ...props }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  
  return (
    <>
      {!isLoaded && !hasError && (
        <div style={{ position: 'absolute', inset: 0, display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1 }}>
          <div className="creative-loader" style={{ width: '30px', height: '30px', borderWidth: '2px', opacity: 0.4 }}></div>
        </div>
      )}
      <Image
        src={src || "/default_image.png"}
        alt={alt}
        className={className}
        priority={props.priority}
        {...props}
        onLoad={() => setIsLoaded(true)}
        onError={() => {
          setIsLoaded(true);
          setHasError(true);
        }}
        style={{ 
          opacity: isLoaded || hasError ? 1 : 0, 
          transition: 'opacity 0.4s ease, transform 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
          zIndex: 2
        }}
      />
    </>
  );
};

export default function Home() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [isNoteOpen, setIsNoteOpen] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [settings, setSettings] = useState({
    "Restaurant Name": "Loading...",
    "Theme Color 1": "#0c5641",
    "Theme Color 2": "#083c2c",
    "Shop Logo URL": ""
  });
  const [loading, setLoading] = useState(true);
  const [loadingProgress, setLoadingProgress] = useState(0);
  const [noteForm, setNoteForm] = useState({ name: "", note: "" });
  const [submitStatus, setSubmitStatus] = useState("idle"); // idle, submitting, success, error
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  useGSAP(() => {
    if (!loading) {
      // Header Animation
      gsap.fromTo(
        ".header-cell",
        { opacity: 0, scale: 0.95, y: -20 },
        { opacity: 1, scale: 1, y: 0, duration: 0.8, ease: "power3.out" }
      );

      // Category Dividers Animation
      gsap.fromTo(
        ".category-divider",
        { opacity: 0, x: -30 },
        { 
          opacity: 1, 
          x: 0, 
          duration: 0.6, 
          stagger: 0.15, 
          ease: "power2.out",
          scrollTrigger: {
            trigger: ".menu-grid",
            start: "top 85%"
          }
        }
      );

      // Menu Items Staggered Animation
      gsap.fromTo(
        ".item-cell",
        { opacity: 0, y: 40, scale: 0.98 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.5,
          stagger: 0.08,
          ease: "back.out(1.2)",
          scrollTrigger: {
            trigger: ".menu-grid",
            start: "top 85%"
          }
        }
      );
    }
  }, { dependencies: [loading, activeCategory], revertOnUpdate: true });

  const SCRIPT_URL = process.env.NEXT_PUBLIC_GOOGLE_SCRIPT_URL || "YOUR_GOOGLE_SCRIPT_WEB_APP_URL_HERE";

  React.useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setLoadingProgress(prev => {
        if (prev >= 95) {
          clearInterval(interval);
          return 95;
        }
        return prev + Math.floor(Math.random() * 8) + 1;
      });
    }, 100);
    return () => clearInterval(interval);
  }, [loading]);

  React.useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch(SCRIPT_URL);
        const json = await response.json();
        if (json.success && json.data) {
          if (json.data.menu) {
            // Map keys from Google Sheet to our app format
            const fetchedItems = json.data.menu.map((row, index) => ({
              id: index + 1,
              title: row["Food Item Name"] || row["Food Item name"] || "Unknown Item",
              price: row["Price"] || "",
              description: row["Description"] || "",
              image: row["Photo Link"] || "/default_image.png",
              category: row["Category"] || "Uncategorized",
            }));
            setMenuItems(fetchedItems);
          }
          if (json.data.settings) {
            const restaurantName = json.data.settings["Restaurant Name"] || "Our Restaurant";
            let rawTheme1 = json.data.settings["Theme Color 1"] || "#0c5641";
            const isDarkTheme = rawTheme1.toLowerCase().includes("|dark");
            const theme1 = rawTheme1.replace(/\|dark/gi, "").trim();
            const theme2 = json.data.settings["Theme Color 2"] || "#083c2c";
            
            setSettings({
              "Restaurant Name": restaurantName,
              "Theme Color 1": theme1,
              "Theme Color 2": theme2,
              "Shop Logo URL": json.data.settings["Shop Logo URL"] || ""
            });
            // Update browser tab title
            document.title = `${restaurantName} Menu`;
            
            // Apply theme colors globally
            document.documentElement.style.setProperty('--primary-green', theme1);
            document.documentElement.style.setProperty('--border-color', theme1);
            document.documentElement.style.setProperty('--bg-green', theme2);
            document.documentElement.style.setProperty('--price-green', theme1);
            
            // Apply Dark Theme if requested
            if (isDarkTheme) {
              document.documentElement.style.setProperty('--card-bg', '#232b35');
              document.documentElement.style.setProperty('--card-hover-bg', '#1e252e');
              document.documentElement.style.setProperty('--desc-color', '#ffffff');
            } else {
              document.documentElement.style.setProperty('--card-bg', '#fff');
              document.documentElement.style.setProperty('--card-hover-bg', '#f9fdfa');
              document.documentElement.style.setProperty('--desc-color', '#555');
            }
            
            // Update browser tab icon color
            const svgIcon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${theme1}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22h8"/><path d="M7 10h10"/><path d="M12 15v7"/><path d="M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"/></svg>`;
            const encodedSvg = encodeURIComponent(svgIcon);
            let link = document.querySelector("link[rel~='icon']");
            if (!link) {
              link = document.createElement("link");
              link.rel = "icon";
              document.head.appendChild(link);
            }
            link.href = `data:image/svg+xml,${encodedSvg}`;
          }
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoadingProgress(100);
        setTimeout(() => setLoading(false), 300);
      }
    }
    fetchData();
  }, []);

  const categories = ["All", ...new Set(menuItems.map(item => item.category))];

  const submitRating = async (e) => {
    e.preventDefault();
    setSubmitStatus("submitting");
    try {
      const finalNote = rating > 0 ? `rate - ${rating} | ${noteForm.note}` : noteForm.note;
      
      await fetch(SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({ name: noteForm.name, note: finalNote })
      });
      setSubmitStatus("success");
      setNoteForm({ name: "", note: "" });
      setRating(0);
      
      setTimeout(() => {
        setIsNoteOpen(false);
        setSubmitStatus("idle");
      }, 3000);
    } catch (error) {
      setSubmitStatus("error");
      console.error(error);
    }
  };

  const closeNoteModal = () => {
    setIsNoteOpen(false);
    setTimeout(() => {
      setSubmitStatus("idle");
      setRating(0);
    }, 300);
  };

  if (loading) {
    return (
      <div style={{ 
        position: 'fixed', inset: 0, backgroundColor: '#ffffff', zIndex: 9999, 
        display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' 
      }}>
        <div className="creative-loader"></div>
        <div style={{
          marginTop: '2rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center'
        }}>
          <h2 className="pulse-text" style={{ 
            fontFamily: 'var(--font-playfair), serif', 
            color: '#000000', 
            letterSpacing: '0.2em', 
            textTransform: 'uppercase', 
            fontSize: '1.2rem',
            marginBottom: '0.5rem'
          }}>
            Loading Menu
          </h2>
          <div style={{
            fontFamily: 'var(--font-inter), sans-serif',
            fontSize: '2rem',
            fontWeight: '300',
            color: '#000',
            letterSpacing: '0.05em'
          }}>
            {loadingProgress}%
          </div>
        </div>
      </div>
    );
  }

  return (
    <main className="menu-wrapper">
      {/* Top Action Bar */}
      <div className="top-action-bar">
        <div className="category-nav-left">
          {/* Desktop Pills */}
          <nav className="category-nav-desktop">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`category-tab ${activeCategory === cat ? "active" : ""}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </nav>

          {/* Mobile Dropdown */}
          <div className="category-nav-mobile">
            <div className="category-select-container">
              <select
                className="category-select"
                value={activeCategory}
                onChange={(e) => setActiveCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="action-right">
          <button 
            className="napkin-note-btn icon-only" 
            onClick={() => { setIsNoteOpen(true); setSubmitStatus("idle"); }}
            aria-label="Rate It"
            title="Rate It"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="menu-grid">
        {/* Header Cell - Spans full width */}
        <div className="menu-cell header-cell" style={{ position: 'relative', zIndex: 1 }}>
          {settings["Shop Logo URL"] && (
            <img 
              src={settings["Shop Logo URL"]} 
              alt="Shop Logo Watermark" 
              className="shop-logo-watermark" 
            />
          )}
          <div className="header-accent-shape"></div>
          <div className="restaurant-pill">{settings["Restaurant Name"]}</div>
          <div className="menu-title-container">
            <span className="menu-title-part">ME</span>
            <span className="menu-title-part">NU</span>
          </div>
        </div>

        {/* Grouped Menu Items */}
        {categories
          .filter((cat) => cat !== "All" && (activeCategory === "All" || activeCategory === cat))
          .map((cat) => {
            const items = menuItems.filter((item) => item.category === cat);
            if (items.length === 0) return null;

            return (
              <React.Fragment key={cat}>
                {/* Category Divider */}
                <div className="category-divider">
                  <h2>{cat}</h2>
                </div>

                {/* Items for this category */}
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className="menu-cell item-cell"
                    style={{ animationDelay: `${(index + 1) * 0.1}s` }}
                  >
                    <div className="item-number">{index + 1}</div>
                    <div className="item-image-wrapper">
                      <ImageWithLoader
                        src={item.image}
                        alt={item.title}
                        fill
                        priority={index < 4}
                        className="item-image"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    </div>
                    <div className="item-details">
                      <div className="item-text-content">
                        <h3 className="item-title">{item.title}</h3>
                        <p className="item-description">{item.description}</p>
                      </div>
                      <div className="item-price-container">
                        <span className="item-price-large">{item.price}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </React.Fragment>
            );
          })}
      </div>
      {/* Rate It Modal */}
      {isNoteOpen && (
        <div className="modal-overlay" onClick={closeNoteModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeNoteModal}>
              &times;
            </button>
            <h2 className="modal-title">Rate It</h2>
            
            {submitStatus === "success" ? (
              <div className="success-message" style={{ textAlign: 'center', padding: '2rem 0' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="var(--primary-green)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginBottom: '1rem' }}>
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                  <polyline points="22 4 12 14.01 9 11.01"></polyline>
                </svg>
                <h3 style={{ color: 'var(--primary-green)', fontFamily: 'var(--font-playfair), serif', fontSize: '1.5rem', marginBottom: '0.5rem' }}>Note Delivered!</h3>
                <p style={{ color: '#555', fontSize: '0.95rem' }}>Thank you! Your note has been safely slid across the counter to the Chef.</p>
              </div>
            ) : (
              <form onSubmit={submitRating}>
                <div className="form-group">
                  <label htmlFor="name">Your Name (or Secret Admirer) 🤫</label>
                  <input 
                    type="text" 
                    id="name" 
                    placeholder="Who's leaving this note?" 
                    value={noteForm.name}
                    onChange={(e) => setNoteForm({ ...noteForm, name: e.target.value })}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                  <label>Your Rating</label>
                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <svg 
                        key={star}
                        xmlns="http://www.w3.org/2000/svg" 
                        width="32" 
                        height="32" 
                        viewBox="0 0 24 24" 
                        fill={(hoverRating || rating) >= star ? "var(--primary-green)" : "none"} 
                        stroke="var(--primary-green)" 
                        strokeWidth="1.5" 
                        strokeLinecap="round" 
                        strokeLinejoin="round"
                        style={{ cursor: 'pointer', transition: 'all 0.2s ease', transform: (hoverRating || rating) >= star ? 'scale(1.1)' : 'scale(1)' }}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                      >
                        <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
                      </svg>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="feedback">A note for the Chef 👨‍🍳 (Required)</label>
                  <textarea 
                    id="feedback" 
                    rows="4" 
                    placeholder="e.g. 'Dear Chef, the truffle steak absolutely changed my life...'" 
                    required
                    value={noteForm.note}
                    onChange={(e) => setNoteForm({ ...noteForm, note: e.target.value })}
                  ></textarea>
                </div>
                
                {submitStatus === "error" && (
                  <div style={{ color: '#d32f2f', marginBottom: '1rem', fontSize: '0.9rem', textAlign: 'center' }}>
                    Failed to send note. Please check your connection and try again.
                  </div>
                )}
                
                <button type="submit" className="submit-btn" disabled={submitStatus === "submitting"}>
                  {submitStatus === "submitting" ? "Sliding Note..." : "Leave Note on Table"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
