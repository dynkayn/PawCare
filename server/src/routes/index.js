import { Router } from 'express'
import { authRouter } from './auth.routes.js'
import { userRouter } from './user.routes.js'
import { adminRouter } from './admin.routes.js'
import { productRouter, categoryRouter } from './product.routes.js'
import { serviceRouter, settingsRouter } from './service.routes.js'
import { petRouter } from './pet.routes.js'
import { appointmentRouter } from './appointment.routes.js'
import { orderRouter } from './order.routes.js'
import { cartRouter } from './cart.routes.js'
import { favoriteRouter } from './favorite.routes.js'
import { reportRouter } from './report.routes.js'
import { homeContentRouter, chatRouter } from './content.routes.js'
import { newsRouter } from './news.routes.js'
import {
  contactRouter,
  newsletterRouter,
  adminContactRouter,
  adminNewsletterRouter,
} from './contact.routes.js'

export const apiRouter = Router()

apiRouter.use('/auth', authRouter)
apiRouter.use('/users', userRouter)
apiRouter.use('/products', productRouter)
apiRouter.use('/categories', categoryRouter)
apiRouter.use('/services', serviceRouter)
apiRouter.use('/settings', settingsRouter)
apiRouter.use('/pets', petRouter)
apiRouter.use('/appointments', appointmentRouter)
apiRouter.use('/orders', orderRouter)
apiRouter.use('/cart', cartRouter)
apiRouter.use('/favorites', favoriteRouter)
apiRouter.use('/home-content', homeContentRouter)
apiRouter.use('/news', newsRouter)
apiRouter.use('/chat', chatRouter)
apiRouter.use('/contact-requests', contactRouter)
apiRouter.use('/newsletter', newsletterRouter)
apiRouter.use('/admin/reports', reportRouter)
apiRouter.use('/admin/contact-requests', adminContactRouter)
apiRouter.use('/admin/newsletter', adminNewsletterRouter)
apiRouter.use('/admin', adminRouter)
