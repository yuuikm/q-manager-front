import { type FC, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { documentsAPI, type PublicDocument } from 'api/documents';
import DocumentCard from 'components/cards/DocumentCard';
import DocumentPreviewModal from 'components/shared/DocumentPreviewModal';
import Toast from 'components/shared/Toast';
import { CardSkeletonGrid } from 'components/ui/StateBlocks';
import { useDocumentActions } from 'hooks/useDocumentActions';
import { DOCUMENTS_SECTION_HEADER } from './config';

const Documents: FC = () => {
  const [documents, setDocuments] = useState<PublicDocument[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const actions = useDocumentActions();

  useEffect(() => {
    documentsAPI
      .getDocuments({ per_page: 6 })
      .then((page) => {
        setDocuments(page.data.slice(0, 6));
        setTotal(page.total);
      })
      .catch(() => setDocuments([]))
      .finally(() => setLoading(false));
  }, []);

  if (!loading && documents.length === 0) return null;

  return (
    <section className="border-b border-slate-200 bg-[#F8FAFC] py-16" id="docs-market">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700">{DOCUMENTS_SECTION_HEADER.tag}</span>
            <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">{DOCUMENTS_SECTION_HEADER.title}</h2>
            <p className="mt-1 text-sm text-slate-600">{DOCUMENTS_SECTION_HEADER.subtitle}</p>
          </div>
          <Link
            to={DOCUMENTS_SECTION_HEADER.allDocsPath}
            className="group flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800"
          >
            {DOCUMENTS_SECTION_HEADER.allDocsLabel}
            {total ? ` (${total})` : ''}
            <span className="material-symbols-outlined text-[18px] transition-transform group-hover:translate-x-0.5">
              arrow_forward
            </span>
          </Link>
        </div>

        {loading ? (
          <CardSkeletonGrid count={3} itemClassName="h-[26rem]" />
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {documents.map((document) => (
              <DocumentCard
                key={document.id}
                document={document}
                status={actions.orderStatus(document)}
                onPreview={actions.openPreview}
                onBuy={actions.buy}
              />
            ))}
          </div>
        )}
      </div>

      <DocumentPreviewModal
        document={actions.previewDocument}
        status={actions.previewDocument ? actions.orderStatus(actions.previewDocument) : null}
        onClose={actions.closePreview}
        onBuy={(document) => {
          actions.closePreview();
          actions.buy(document);
        }}
      />
      <Toast message={actions.message} onClose={actions.clearMessage} />
    </section>
  );
};

export default Documents;
