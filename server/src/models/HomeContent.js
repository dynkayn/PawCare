import mongoose from 'mongoose'
import { schemaOptions } from '../utils/ids.js'

const bannerSchema = new mongoose.Schema(
  {
    id: String,
    title: String,
    subtitle: String,
    image: String,
    buttonText: String,
    buttonLink: String,
    secondaryText: String,
    secondaryLink: String,
    // Hien tieu de, mo ta va nut de len anh (dung cho anh chup chua co chu)
    showText: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
  },
  { _id: false }
)

const homeContentSchema = new mongoose.Schema(
  {
    _id: { type: String, default: 'home' },
    banners: { type: [bannerSchema], default: [] },
    galleryImages: { type: [String], default: [] },
    intro: {
      title: { type: String, default: '' },
      description: { type: String, default: '' },
    },
    featuredServicesTitle: String,
    featuredServicesSubtitle: String,
    featuredProductsTitle: String,
    featuredProductsSubtitle: String,
    galleryTitle: String,
    gallerySubtitle: String,
    promoTitle: String,
    contactTitle: String,
    contactSubtitle: String,
  },
  schemaOptions
)

export const HomeContent = mongoose.model('HomeContent', homeContentSchema)
