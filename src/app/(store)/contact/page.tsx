import Link from "next/link";
import { SocialFollow } from "@/components/social-follow";
import { ContactForm } from "@/components/contact-form";
import { getPageData } from "@/lib/store";

export const metadata = {
  title: "Liên hệ — Nike Performance Store",
  description: "Liên hệ với Nike Performance Store. Chúng tôi luôn sẵn sàng hỗ trợ bạn.",
};

/** Bản đồ demo — thay query hoặc iframe khi có địa chỉ cửa hàng thật */
const MAP_EMBED_SRC =
  "https://www.google.com/maps?q=Nike+Vincom+Center+Ho+Chi+Minh&z=15&hl=vi&output=embed";

const STORE = {
  address:
    "Vincom Center Đồng Khởi, 72 Lê Thánh Tôn, P. Bến Nghé, Q.1, TP. Hồ Chí Minh",
  phone: "(+84) 28 3822 0123",
  /** Chuẩn tel: — chỉ số và dấu + */
  phoneTel: "+842838220123",
  email: "hotro@nikeperformance.vn",
};

export default async function ContactPage() {
  const page = await getPageData("contact");

  return (
    <div className="contact-page">
      <header className="contact-page__masthead">
        <h1 className="contact-page__title">{page?.title ?? "Liên hệ"}</h1>
        <nav className="contact-page__crumb" aria-label="Breadcrumb">
          <Link href="/">Trang chủ</Link>
          <span aria-hidden> / </span>
          <span>Liên hệ</span>
        </nav>
      </header>

      <section className="contact-page__map-wrap" aria-label="Bản đồ">
        <iframe
          title="Bản đồ cửa hàng Nike Performance Store"
          src={MAP_EMBED_SRC}
          className="contact-page__map"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      </section>

      <section className="contact-page__band">
        <div className="container-shell contact-page__inner">
          <h2 className="contact-page__section-title">Liên hệ ngay</h2>

          <div className="contact-page__split">
            <ContactForm />

            <div className="contact-info">
              <dl className="contact-info__list">
                <div className="contact-info__row">
                  <dt>Địa chỉ</dt>
                  <dd>{STORE.address}</dd>
                </div>
                <div className="contact-info__row">
                  <dt>Số điện thoại</dt>
                  <dd>
                    <a href={`tel:${STORE.phoneTel}`}>{STORE.phone}</a>
                  </dd>
                </div>
                <div className="contact-info__row">
                  <dt>Email</dt>
                  <dd>
                    <a href={`mailto:${STORE.email}`}>{STORE.email}</a>
                  </dd>
                </div>
              </dl>

              {page?.body ? (
                <div
                  className="contact-info__cms content-body"
                  dangerouslySetInnerHTML={{ __html: page.body }}
                />
              ) : null}

              <SocialFollow className="contact-info__social-wrap" />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
