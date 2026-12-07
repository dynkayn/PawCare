import { Helmet } from 'react-helmet-async'
import { Tag, Newspaper } from 'lucide-react'
import SectionTitle from '../../components/common/SectionTitle'
import EmptyState from '../../components/ui/EmptyState'
import { formatDate } from '../../utils/format'

const NEWS = [
  {
    id: 'news-1',
    title: 'Ưu đãi 20% combo Tắm & Grooming cơ bản',
    excerpt:
      'Trong tháng này, PawCare dành ưu đãi 20% cho combo Tắm & Grooming cơ bản áp dụng cho mọi khách hàng.',
    image: 'https://placehold.co/800x450/F97316/ffffff?text=Khuyen+mai+20%',
    type: 'promotion',
    publishedAt: '2024-11-25T02:00:00.000Z',
  },
  {
    id: 'news-2',
    title: 'Hướng dẫn tắm đúng cách cho chó con',
    excerpt:
      'Mẹo tắm cho chó con tại nhà không bị hoảng, cùng lịch tiêm phòng quan trọng trong năm đầu tiên.',
    image: 'https://placehold.co/800x450/0D9488/ffffff?text=Huong+dan+tam+cho+cho',
    type: 'tip',
    publishedAt: '2024-11-10T02:00:00.000Z',
  },
  {
    id: 'news-3',
    title: 'PawCare mở rộng dịch vụ lưu trú theo giờ',
    excerpt:
      'Giờ đây bạn có thể gửi bé ở lại PawCare theo giờ trong ngày, phù hợp với lịch làm việc bận rộn.',
    image: 'https://placehold.co/800x450/7C2D12/ffffff?text=Luu+tru+theo+gio',
    type: 'service',
    publishedAt: '2024-10-28T02:00:00.000Z',
  },
  {
    id: 'news-4',
    title: '5 loại thức ăn mèo nên tránh',
    excerpt:
      'Những thành phần có thể gây hại sức khỏe mèo và cách chọn thức ăn phù hợp theo độ tuổi.',
    image: 'https://placehold.co/800x450/115E59/ffffff?text=Thuc+an+cho+meo',
    type: 'tip',
    publishedAt: '2024-10-12T02:00:00.000Z',
  },
  {
    id: 'news-5',
    title: 'Mua 2 tặng 1 thức ăn hạt tháng 12',
    excerpt: 'Áp dụng với toàn bộ thức ăn hạt thương hiệu PawCare và NutriMax tại cửa hàng.',
    image: 'https://placehold.co/800x450/EA580C/ffffff?text=Mua+2+tang+1',
    type: 'promotion',
    publishedAt: '2024-12-01T02:00:00.000Z',
  },
  {
    id: 'news-6',
    title: 'PawCare tuyển dụng nhân viên chăm sóc thú cưng',
    excerpt:
      'Cơ hội nghề nghiệp tại tiệm chăm sóc thú cưng PawCare với môi trường làm việc thân thiện.',
    image: 'https://placehold.co/800x450/0F766E/ffffff?text=Tuyen+dung',
    type: 'company',
    publishedAt: '2024-09-20T02:00:00.000Z',
  },
]

export default function NewsPage() {
  return (
    <>
      <Helmet>
        <title>Tin tức & Khuyến mãi - PawCare</title>
        <meta
          name="description"
          content="Tin tức, mẹo chăm sóc thú cưng và các chương trình khuyến mãi tại PawCare."
        />
      </Helmet>

      <div className="border-b border-neutral-200 bg-white">
        <div className="container-page py-8 md:py-12">
          <SectionTitle
            title="Tin tức & Khuyến mãi"
            subtitle="Cập nhật mẹo chăm sóc thú cưng và ưu đãi mới nhất từ PawCare"
          />
        </div>
      </div>

      <div className="container-page py-10 md:py-14">
        {NEWS.length === 0 ? (
          <EmptyState
            icon={Newspaper}
            title="Chưa có bài viết nào"
            description="Hãy quay lại sau để xem tin tức mới nhất từ PawCare."
          />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {NEWS.map((item) => (
              <article
                key={item.id}
                className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-card transition hover:shadow-card-hover"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="aspect-[16/9] w-full object-cover"
                />
                <div className="flex flex-1 flex-col p-5">
                  <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700">
                    <Tag className="h-3 w-3" aria-hidden="true" />
                    {item.type === 'promotion' ? 'Khuyến mãi' : 'Tin tức'}
                  </span>
                  <h2 className="mt-3 text-base font-bold text-neutral-900">{item.title}</h2>
                  <p className="mt-1.5 line-clamp-3 text-sm text-neutral-600">{item.excerpt}</p>
                  <p className="mt-auto pt-4 text-xs text-neutral-400">
                    {formatDate(item.publishedAt)}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
