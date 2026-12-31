import { formatPrice } from "../../../lib/format";

export function ProductPrice({
  price,
  compareAtPrice,
}: {
  price: number;
  compareAtPrice: number | null;
}) {
  const onSale = compareAtPrice !== null && compareAtPrice > price;
  if (!onSale) {
    return (
      <div className="price">
        <span className="price__regular">{formatPrice(price)}</span>
      </div>
    );
  }
  return (
    <div className="price price--sale">
      <span className="price__compare">{formatPrice(compareAtPrice)}</span>
      <span className="price__sale">{formatPrice(price)}</span>
    </div>
  );
}