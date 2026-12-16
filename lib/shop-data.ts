export type Product = {
  id: string
  name: string
  brand: string
  category: string
  format: string
  price: number
  image: string
  description: string
  available: boolean
  alcohol?: boolean
}

export const categories = ["Todo", "Cervezas", "Vinos", "Aperitivos", "Gaseosas", "Aguas", "Energizantes"]

export const products: Product[] = [
  { id: "ipa", name: "Cerveza IPA", brand: "Patagonia", category: "Cervezas", format: "Lata 473 ml", price: 2450, image: "https://images.unsplash.com/photo-1608270586620-248524c67de9?auto=format&fit=crop&w=700&q=85", description: "Una IPA intensa, de perfil cítrico y final amargo. Ideal para disfrutar bien fría.", available: true, alcohol: true },
  { id: "malbec", name: "Malbec Reserva", brand: "Finca Las Moras", category: "Vinos", format: "Botella 750 ml", price: 7890, image: "https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=700&q=85", description: "Malbec de color profundo, con notas de frutos rojos y un final amable.", available: true, alcohol: true },
  { id: "gin", name: "Gin London Dry", brand: "Brighton", category: "Aperitivos", format: "Botella 700 ml", price: 12400, image: "https://images.unsplash.com/photo-1551538827-9c037cb4f32a?auto=format&fit=crop&w=700&q=85", description: "Gin de carácter seco y botánicos definidos. Una buena base para tus tragos.", available: true, alcohol: true },
  { id: "cola", name: "Cola Original", brand: "Coca-Cola", category: "Gaseosas", format: "Botella 2.25 l", price: 3190, image: "https://images.unsplash.com/photo-1554866585-cd94860890b7?auto=format&fit=crop&w=700&q=85", description: "La clásica para compartir. Servir bien fría.", available: true },
  { id: "tonic", name: "Agua tónica", brand: "Paso de los Toros", category: "Gaseosas", format: "Botella 1.5 l", price: 1890, image: "https://images.unsplash.com/photo-1527960471264-932f39eb5846?auto=format&fit=crop&w=700&q=85", description: "Burbujeante, refrescante y perfecta para acompañar tus aperitivos.", available: true },
  { id: "water", name: "Agua sin gas", brand: "Villavicencio", category: "Aguas", format: "Botella 2 l", price: 1450, image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?auto=format&fit=crop&w=700&q=85", description: "Agua mineral natural para hidratarte en cualquier momento.", available: true },
  { id: "energy", name: "Energy Drink", brand: "Monster", category: "Energizantes", format: "Lata 473 ml", price: 2750, image: "https://images.unsplash.com/photo-1622543925917-763c34d1a86e?auto=format&fit=crop&w=700&q=85", description: "Bebida energizante con sabor intenso. Consumir con moderación.", available: true },
  { id: "lager", name: "Cerveza Lager", brand: "Andes Origen", category: "Cervezas", format: "Pack x6 · 473 ml", price: 9990, image: "https://images.unsplash.com/photo-1535958636474-b021ee887b13?auto=format&fit=crop&w=700&q=85", description: "Lager suave y equilibrada, en pack para compartir.", available: false, alcohol: true },
]

export const promotions = [
  { id: "after", eyebrow: "COMBO DEMO · VIGENCIA ILUSTRATIVA", title: "NOCHE\nDE AMIGOS", detail: "2 IPA Patagonia + 1 tónica", price: 6490, accent: "pink", products: ["Cerveza IPA", "Agua tónica"], validity: "Vigencia de demostración", terms: "Precio y disponibilidad ilustrativos. No constituye una oferta real." },
  { id: "citrus", eyebrow: "SELECCIÓN DEMO · VIGENCIA ILUSTRATIVA", title: "PLAN\nREFRESCO", detail: "Cola Original + Agua sin gas", price: 3890, accent: "yellow", products: ["Cola Original", "Agua sin gas"], validity: "Vigencia de demostración", terms: "Precio y disponibilidad ilustrativos. No constituye una oferta real." },
]

export const money = (amount: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 }).format(amount)
