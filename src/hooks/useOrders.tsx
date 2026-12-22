import { type FC, type ReactNode, createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAppSelector } from 'store/hooks';
import { COURSE_ENDPOINTS, DOCUMENT_ENDPOINTS } from 'constants/endpoints';

export type PaymentStatus = 'created' | 'contract' | 'paid';

export const ORDER_STATUS: Record<PaymentStatus, { label: string; icon: string; hint: string; badge: string }> = {
  created: {
    label: 'Заявка на рассмотрении',
    icon: 'schedule',
    hint: 'Менеджер свяжется с вами для оформления договора',
    badge: 'border-amber-200 bg-amber-50 text-amber-800',
  },
  contract: {
    label: 'Ожидает оплаты',
    icon: 'contract',
    hint: 'Договор оформлен, доступ откроется после оплаты',
    badge: 'border-brand-200 bg-brand-50 text-brand-800',
  },
  paid: {
    label: 'Оплачено',
    icon: 'check_circle',
    hint: 'Доступ открыт в личном кабинете',
    badge: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  },
};

export const ORDERS_CHANGED_EVENT = 'ordersChanged';

interface OrdersContextValue {
  courseStatus: (id: number) => PaymentStatus | null;
  documentStatus: (id: number) => PaymentStatus | null;
  loaded: boolean;
}

const OrdersContext = createContext<OrdersContextValue>({
  courseStatus: () => null,
  documentStatus: () => null,
  loaded: false,
});

const rank: Record<PaymentStatus, number> = { created: 1, contract: 2, paid: 3 };

const collect = (items: { id: number; status?: string }[]) => {
  const map: Record<number, PaymentStatus> = {};
  items.forEach(({ id, status }) => {
    const value = (status && status in rank ? status : 'created') as PaymentStatus;
    if (!map[id] || rank[value] > rank[map[id]]) map[id] = value;
  });
  return map;
};

const fetchJson = async <T,>(url: string, token: string): Promise<T | null> => {
  const response = await fetch(url, { headers: { Authorization: `Bearer ${token}`, Accept: 'application/json' } });
  return response.ok ? response.json() : null;
};

export const OrdersProvider: FC<{ children: ReactNode }> = ({ children }) => {
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const [courses, setCourses] = useState<Record<number, PaymentStatus>>({});
  const [documents, setDocuments] = useState<Record<number, PaymentStatus>>({});
  const [loaded, setLoaded] = useState(false);

  const load = useCallback(async () => {
    const token = localStorage.getItem('auth_token');
    if (!isAuthenticated || !token) {
      setCourses({});
      setDocuments({});
      setLoaded(true);
      return;
    }
    const [enrolled, purchased] = await Promise.all([
      fetchJson<{ enrollments?: { course_id: number; payment_status?: string }[] }>(COURSE_ENDPOINTS.USER_ENROLLED_COURSES, token).catch(() => null),
      fetchJson<{ purchases?: { document_id: number; payment_status?: string }[] }>(DOCUMENT_ENDPOINTS.USER_PURCHASED_DOCUMENTS, token).catch(() => null),
    ]);
    setCourses(collect((enrolled?.enrollments ?? []).map((item) => ({ id: Number(item.course_id), status: item.payment_status }))));
    setDocuments(collect((purchased?.purchases ?? []).map((item) => ({ id: Number(item.document_id), status: item.payment_status }))));
    setLoaded(true);
  }, [isAuthenticated]);

  useEffect(() => {
    load();
    window.addEventListener(ORDERS_CHANGED_EVENT, load);
    return () => window.removeEventListener(ORDERS_CHANGED_EVENT, load);
  }, [load]);

  const value = useMemo<OrdersContextValue>(
    () => ({
      courseStatus: (id) => courses[id] ?? null,
      documentStatus: (id) => documents[id] ?? null,
      loaded,
    }),
    [courses, documents, loaded],
  );

  return <OrdersContext.Provider value={value}>{children}</OrdersContext.Provider>;
};

export const useOrders = () => useContext(OrdersContext);

export const notifyOrdersChanged = () => window.dispatchEvent(new Event(ORDERS_CHANGED_EVENT));
