import { randomBytes } from 'node:crypto'

// Sinh id ngan co tien to, giong du lieu gia lap cua frontend: apt-1a2b3c
export function makeId(prefix) {
  return `${prefix}-${randomBytes(4).toString('hex')}`
}

// Lay id cua 1 document/lean object: sau transform la `id`, con truoc do la `_id`
export function idOf(doc) {
  if (!doc) return ''
  return String(doc.id ?? doc._id ?? '')
}

// Cau hinh chung cho schema: tra ve truong `id` (chuoi) thay vi `_id`, bo __v
export const schemaOptions = {
  versionKey: false,
  toJSON: {
    transform(_doc, ret) {
      if (ret._id !== undefined) {
        ret.id = String(ret._id)
        delete ret._id
      }
      return ret
    },
  },
  toObject: {
    transform(_doc, ret) {
      if (ret._id !== undefined) {
        ret.id = String(ret._id)
        delete ret._id
      }
      return ret
    },
  },
}
