import styles from "@/app/(store)/admin/orders/[id]/invoice-print.module.css";

/** Print-only order summary. Never infer that payment happened from order creation. */
type InvoiceOrder = {
  id: string;
  created_at: string;
  status: string;
  recipient_name: string;
  recipient_phone: string;
  buyer_name: string | null;
  buyer_email: string;
  shipping_city: string;
  shipping_province: string | null;
  shipping_address: string;
  postal_code: string | null;
  building: string | null;
  unit: string | null;
  shipping_method: string;
  payment_status: string;
  payment_reference: string | null;
  subtotal: number;
  shipping_fee: number;
  total: number;
  note: string | null;
};

type InvoiceLine = {
  product_name: string;
  quantity: number;
  unit_price: number;
  amount: number;
};

const orderNames: Record<string, string> = {
  received: "دریافت‌شده",
  processing: "در حال پردازش",
  shipped: "ارسال‌شده",
  delivered: "تحویل‌شده",
  cancelled: "لغوشده",
};
const paymentNames: Record<string, string> = {
  unpaid: "پرداخت‌نشده",
  pending: "در انتظار تأیید",
  paid: "پرداخت‌شده",
  failed: "ناموفق",
  refunded: "بازگشت وجه",
};
const shippingNames: Record<string, string> = {
  post: "ارسال پستی",
  express: "ارسال سریع",
  pickup: "تحویل حضوری",
};
const amount = (value: number) => Number(value).toLocaleString("fa-IR");

export default function AdminA5Invoice({ order, items }: { order: InvoiceOrder; items: InvoiceLine[] }) {
  return (
    <section
      aria-label="فاکتور سفارش برای چاپ A5"
      className={styles.invoice}
      data-compact={items.length > 8 ? "true" : "false"}
      dir="rtl"
    >
      <header className={styles.heading}>
        <div>
          <strong className={styles.brand}>MISS DOOD</strong>
          <h2>فاکتور سفارش</h2>
        </div>
        <div className={styles.orderInfo}>
          <div>تاریخ: {new Date(order.created_at).toLocaleString("fa-IR")}</div>
          <div>شماره: <bdi dir="ltr" className={styles.orderId}>{order.id}</bdi></div>
        </div>
      </header>

      <div className={styles.details}>
        <section className={styles.detailCard}>
          <h3>اطلاعات خریدار</h3>
          <p><b>نام:</b> {order.recipient_name}</p>
          {order.buyer_name && order.buyer_name !== order.recipient_name && <p><b>نام حساب:</b> {order.buyer_name}</p>}
          <p><b>تلفن:</b> <bdi dir="ltr">{order.recipient_phone}</bdi></p>
          <p><b>ایمیل:</b> <bdi dir="ltr" className={styles.breakable}>{order.buyer_email}</bdi></p>
        </section>
        <section className={styles.detailCard}>
          <h3>ارسال و پرداخت</h3>
          <p><b>روش ارسال:</b> {shippingNames[order.shipping_method] ?? order.shipping_method}</p>
          <p><b>وضعیت سفارش:</b> {orderNames[order.status] ?? order.status}</p>
          <p><b>وضعیت پرداخت:</b> {paymentNames[order.payment_status] ?? "نامشخص"}</p>
          {order.payment_status === "paid" && order.payment_reference &&
            <p><b>مرجع پرداخت:</b> <bdi dir="ltr" className={styles.breakable}>{order.payment_reference}</bdi></p>}
          <p><b>مقصد:</b> {order.shipping_province ? `${order.shipping_province}، ` : ""}{order.shipping_city}</p>
        </section>
      </div>

      <div className={styles.address}>
        <b>نشانی تحویل:</b> {order.shipping_address}
        {order.building ? `، پلاک ${order.building}` : ""}
        {order.unit ? `، واحد ${order.unit}` : ""}
        {order.postal_code ? <> | <b>کد پستی:</b> <bdi dir="ltr">{order.postal_code}</bdi></> : null}
      </div>

      <table className={styles.items}>
        <colgroup><col className={styles.indexCol}/><col/><col className={styles.quantityCol}/><col className={styles.priceCol}/><col className={styles.priceCol}/></colgroup>
        <thead><tr>
          <th>ردیف</th><th>کالا</th><th>تعداد</th><th>واحد (تومان)</th><th>جمع (تومان)</th>
        </tr></thead>
        <tbody>{items.map((item, index) => <tr key={`${index}-${item.product_name}`}>
          <td>{amount(index + 1)}</td>
          <td>{item.product_name}</td>
          <td>{amount(item.quantity)}</td>
          <td>{amount(item.unit_price)}</td>
          <td>{amount(item.amount)}</td>
        </tr>)}</tbody>
      </table>

      <div className={styles.totals}>
        <div><span>جمع کالاها</span><span>{amount(order.subtotal)} تومان</span></div>
        <div><span>هزینه ارسال</span><span>{amount(order.shipping_fee)} تومان</span></div>
        <div className={styles.grandTotal}><span>مبلغ کل</span><strong>{amount(order.total)} تومان</strong></div>
      </div>

      {order.note && <p className={styles.note}><b>یادداشت سفارش:</b> {order.note}</p>}
      <footer className={styles.footnote}>این سند خلاصه سفارش است؛ وضعیت پرداخت فقط مطابق سوابق تأییدشده ثبت می‌شود و فاکتور رسمی مالیاتی محسوب نمی‌شود.</footer>
    </section>
  );
}
