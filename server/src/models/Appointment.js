import mongoose from 'mongoose'
import { schemaOptions } from '../utils/ids.js'

const appointmentSchema = new mongoose.Schema(
  {
    _id: { type: String, default: () => `apt-${Math.random().toString(16).slice(2, 10)}` },
    userId: { type: String, ref: 'User', required: true, index: true },
    petId: { type: String, ref: 'Pet', required: true },
    serviceId: { type: String, ref: 'Service', required: true },
    startTime: { type: Date, required: true, index: true },
    endTime: { type: Date, required: true },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'completed', 'cancelled'],
      default: 'pending',
    },
    note: { type: String, default: '' },
    totalPrice: { type: Number, default: 0 },
    paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
    paidAt: { type: Date, default: null },
  },
  schemaOptions
)

export const Appointment = mongoose.model('Appointment', appointmentSchema)
