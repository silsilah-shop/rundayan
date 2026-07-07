//file: src/types/shop.ts
export interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  discount_price: number | null
  stock: number
  category_id: string
  images: string[]
  weight: number | null
  dimensions: string | null
  is_active: boolean
  is_featured: boolean
  created_at: string
  updated_at: string
  categories?: Category
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string
  parent_id: string | null
  created_at: string
}

export interface CartItem {
  id: string
  user_id: string | null
  session_id: string | null
  product_id: string
  quantity: number
  created_at: string
  updated_at: string
  products?: Product
}