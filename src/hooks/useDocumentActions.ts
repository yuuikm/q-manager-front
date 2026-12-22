import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppSelector } from 'store/hooks';
import { documentsAPI, type PublicDocument } from 'api/documents';
import { ROUTES, routeHelpers } from 'constants/routes';
import { useOrders } from 'hooks/useOrders';

export const useDocumentActions = () => {
  const navigate = useNavigate();
  const isAuthenticated = useAppSelector((state) => state.auth.isAuthenticated);
  const [previewDocument, setPreviewDocument] = useState<PublicDocument | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const { documentStatus } = useOrders();

  const orderStatus = useCallback((document: PublicDocument) => documentStatus(document.id), [documentStatus]);
  const isPurchased = useCallback((document: PublicDocument) => documentStatus(document.id) === 'paid', [documentStatus]);

  const buy = useCallback(
    async (document: PublicDocument) => {
      if (!isAuthenticated) {
        window.dispatchEvent(new CustomEvent('showAuthModal', { detail: { type: 'login' } }));
        return;
      }
      const status = documentStatus(document.id);
      if (status && status !== 'paid') {
        navigate(`${ROUTES.PROFILE}?tab=documents`);
        return;
      }
      if (status === 'paid' || !Number(document.price)) {
        try {
          await documentsAPI.download(document);
        } catch (err) {
          setMessage(err instanceof Error ? err.message : 'Не удалось скачать документ');
        }
        return;
      }
      navigate(routeHelpers.checkout('document', document.id));
    },
    [isAuthenticated, navigate, documentStatus],
  );

  return {
    previewDocument,
    openPreview: setPreviewDocument,
    closePreview: useCallback(() => setPreviewDocument(null), []),
    isPurchased,
    orderStatus,
    buy,
    message,
    clearMessage: useCallback(() => setMessage(null), []),
  };
};
