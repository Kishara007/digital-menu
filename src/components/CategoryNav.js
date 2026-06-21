export default function CategoryNav({ categories }) {
  if (!categories || categories.length <= 1) return null;

  const handleScroll = (e, category) => {
    e.preventDefault();
    const element = document.getElementById(`category-${category}`);
    if (element) {
      const yOffset = -80; // Offset for sticky nav height
      const y = element.getBoundingClientRect().top + window.scrollY + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }
  };

  return (
    <nav className="category-nav animate-fade-in">
      <div className="category-nav-scroll">
        {categories.map((cat) => (
          <a 
            key={cat} 
            href={`#category-${cat}`}
            onClick={(e) => handleScroll(e, cat)}
            className="category-nav-link"
          >
            {cat}
          </a>
        ))}
      </div>
    </nav>
  );
}
