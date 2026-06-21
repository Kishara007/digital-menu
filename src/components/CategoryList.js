import MenuItem from './MenuItem';

export default function CategoryList({ category, items }) {
  return (
    <section id={`category-${category}`} className="category">
      <h2 className="category-title">
        <span>{category}</span>
      </h2>
      <div className="category-items">
        {items.map((item, idx) => (
          <MenuItem key={idx} item={item} />
        ))}
      </div>
    </section>
  );
}
