import { ProductListItem } from '@models/product';


export default function getProducts() {
  return fetch('/api/products').then((response) => {
    return response.json() as Promise<ProductListItem[]>;
  });
}

export function deleteProduct(id: number) {
  return fetch(`/api/products/${id}`, { method: 'DELETE' }).then((response) => {
    if (!response.ok) {
      throw new Error('Failed to delete product');
    }
  });
}
