export default function MenuItem({ item }) {
  const isSoldOut = item.Availability === "Sold Out";
  const imageUrl = item['Image URL'];

  return (
    <div className={`menu-item ${isSoldOut ? "sold-out" : ""} animate-fade-in`}>
      <div className="menu-item-text-row">
        <h3 className="menu-item-title">
          {item['Item Name']}
          {isSoldOut && <span className="sold-out-badge">Sold Out</span>}
        </h3>
        <span className="menu-item-dots"></span>
        <span className="menu-item-price">{item.Price}</span>
      </div>
      <div className="menu-item-details">
        <p className="menu-item-desc">{item.Description}</p>
        {imageUrl && (
          <img 
            src={imageUrl} 
            alt={item['Item Name']} 
            className="menu-item-thumb"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        )}
      </div>
    </div>
  );
}
