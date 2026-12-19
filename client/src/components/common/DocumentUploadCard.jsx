/* From Uiverse.io by Javierrocadev - https://uiverse.io/Javierrocadev/tender-cougar-56
MIT License, Copyright (c) Javierrocadev (Javier Roca) */
// Document upload, search, preview, download, and deletion.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, CloudUpload, Download, Eye, FileText, Trash2 } from 'lucide-react';
import api from '../../services/api';
import ActionButton from './ActionButton';
import { Card } from './Card';
import ConfirmationDialog from './ConfirmationDialog';
import Modal from './Modal';
import SearchToolbar from './SearchToolbar';

// Document delivery URL for preview or download.
function documentDeliveryUrl(documentId, download = false) {
  return api.getUri({ url: `/documents/${documentId}/preview${download ? '?download=1' : ''}` });
}

// Preview response error message extraction.
async function getPreviewErrorMessage(error) {
  const response = error.response?.data;
  if (response instanceof Blob) {
    try {
      return JSON.parse(await response.text()).message || 'Could not load this preview.';
    } catch {
      return 'Could not load this preview.';
    }
  }
  return response?.message || 'Could not load this preview.';
}

// File size label for the document list.
function formatBytes(bytes) {
  if (!bytes) return 'File size unavailable';
  if (bytes < 1024 * 1024) return `${Math.ceil(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

// Document upload, linked application, preview, and deletion workflows.
export default function DocumentUploadCard() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [applicationId, setApplicationId] = useState('');
  const [applications, setApplications] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applicationsError, setApplicationsError] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadComplete, setUploadComplete] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [previewDocument, setPreviewDocument] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewError, setPreviewError] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [search, setSearch] = useState('');
  const fileInput = useRef(null);

  // Saved document and application list request.
  useEffect(() => {
    let active = true;
    Promise.allSettled([api.get('/documents'), api.get('/applications', { params: { limit: 50 } })])
      .then(([documentResult, applicationResult]) => {
        if (!active) return;
        if (documentResult.status === 'fulfilled')
          setDocuments(documentResult.value.data.documents);
        else
          setError(
            documentResult.reason.response?.data?.message || 'Could not load your documents.',
          );
        if (applicationResult.status === 'fulfilled')
          setApplications(applicationResult.value.data.applications);
        else
          setApplicationsError(
            applicationResult.reason.response?.data?.message ||
              'Could not load application choices.',
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  // Temporary PDF preview URL lifecycle.
  useEffect(() => {
    if (!previewDocument) {
      setPreviewUrl('');
      setPreviewError('');
      setPreviewLoading(false);
      return undefined;
    }

    let active = true;
    let objectUrl;
    setPreviewUrl('');
    setPreviewError('');

    if (previewDocument.mimeType === 'application/pdf') {
      setPreviewLoading(true);
      api
        .get(`/documents/${previewDocument._id}/preview`, { responseType: 'blob' })
        .then(({ data }) => {
          objectUrl = URL.createObjectURL(new Blob([data], { type: 'application/pdf' }));
          if (active) setPreviewUrl(objectUrl);
        })
        .catch(async (err) => {
          const message = await getPreviewErrorMessage(err);
          if (active) setPreviewError(message);
        })
        .finally(() => {
          if (active) setPreviewLoading(false);
        });
    } else if (previewDocument.mimeType.startsWith('image/')) {
      setPreviewUrl(previewDocument.url);
      setPreviewLoading(false);
    } else {
      setPreviewError('Preview is unavailable for this file type. Download it to open it.');
      setPreviewLoading(false);
    }

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [previewDocument]);

  // Selected document upload and optional application link.
  async function upload(event) {
    event.preventDefault();
    if (!selectedFile || uploading) return;
    setUploading(true);
    setUploadComplete(false);
    setError('');
    setSuccess('');
    try {
      const body = new FormData();
      body.append('document', selectedFile);
      if (applicationId) body.append('applicationId', applicationId);
      const { data } = await api.post('/documents', body, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setDocuments((current) => [data.document, ...current]);
      setUploadedFileName(selectedFile.name);
      setSuccess('Upload Success');
      setUploadComplete(true);
      setUploadOpen(false);
      setSelectedFile(null);
      setApplicationId('');
      if (fileInput.current) fileInput.current.value = '';
    } catch (err) {
      setError(err.response?.data?.message || 'Could not upload this document.');
    } finally {
      setUploading(false);
    }
  }

  // Selected document deletion and list update.
  async function remove() {
    await api.delete(`/documents/${deleteTarget._id}`);
    setDocuments((current) => current.filter((document) => document._id !== deleteTarget._id));
  }

  // File type and size validation before upload.
  function chooseFile(event) {
    const file = event.target.files?.[0] || null;
    setError('');
    setSuccess('');
    setUploadComplete(false);
    if (file && file.size > 15 * 1024 * 1024) {
      setSelectedFile(null);
      event.target.value = '';
      setError('Documents must be 15 MB or smaller.');
      return;
    }
    setSelectedFile(file);
  }

  const matchingDocuments = documents.filter((document) => {
    const application = document.applicationId;
    const searchableText = [document.name, application?.jobTitle, application?.company]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase();
    return searchableText.includes(search.trim().toLocaleLowerCase());
  });

  // Shared upload form used in the empty state and add-document dialog.
  const uploadPanel = (
    <section className="documents-upload-panel">
      {/* Upload overview and supported file formats. */}
      <div className="documents-upload-copy">
        <span className="eyebrow">KEEP YOUR MATERIALS CLOSE</span>
        <h2>Resume and documents</h2>
        <p>
          Upload a resume or supporting document to DevTrack and keep it linked to an application.
        </p>
        <span className="documents-upload-note">PDF, Word, PNG, JPEG, or WebP · up to 15 MB</span>
      </div>
      {/* File picker, optional application link, and upload feedback. */}
      <form className="documents-upload-action" onSubmit={upload}>
        <div className="devtrack-upload-container">
          <div className="devtrack-upload-folder" aria-hidden="true">
            <div className="devtrack-upload-folder__front">
              <div className="devtrack-upload-folder__tip" />
              <div className="devtrack-upload-folder__cover" />
            </div>
            <div className="devtrack-upload-folder__back devtrack-upload-folder__cover" />
          </div>
          <label className="devtrack-file-upload">
            <input
              ref={fileInput}
              type="file"
              accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp"
              onChange={chooseFile}
              disabled={uploading}
              aria-label="Choose a resume or document"
            />
            {selectedFile ? 'Choose another file' : 'Choose a file'}
          </label>
        </div>
        <label className="documents-application-select">
          Link to application (optional)
          <select
            value={applicationId}
            onChange={(event) => setApplicationId(event.target.value)}
            disabled={uploading}
          >
            <option value="">No application</option>
            {applications.map((application) => (
              <option key={application._id} value={application._id}>
                {application.jobTitle} · {application.company}
              </option>
            ))}
          </select>
        </label>
        {applicationsError && (
          <p className="documents-upload-error" role="alert">
            {applicationsError}
          </p>
        )}
        <button
          className="primary documents-upload-submit"
          type="submit"
          disabled={!selectedFile || uploading}
        >
          {uploading ? 'Uploading…' : 'Upload to DevTrack'}
        </button>
        {selectedFile && (
          <p className="documents-upload-status" role="status">
            <FileText size={15} />
            <span>
              {selectedFile.name} selected · {formatBytes(selectedFile.size)}. Ready to upload.
            </span>
          </p>
        )}
        {error && (
          <p className="documents-upload-error" role="alert">
            {error}
          </p>
        )}
        {success && (
          <p className="documents-upload-success" role="status">
            {success}
          </p>
        )}
      </form>
    </section>
  );

  return (
    <>
      {/* Empty library upload state or saved document list. */}
      {loading ? (
        <div className="documents-loading empty-inline">Loading your documents…</div>
      ) : documents.length === 0 ? (
        uploadPanel
      ) : (
        <section className="documents-list-section" aria-labelledby="documents-list-title">
          {/* Document list heading, add action, and live search. */}
          <div className="documents-list-header">
            <h2 id="documents-list-title">Your documents</h2>
            <ActionButton onClick={() => setUploadOpen(true)}>Add documents</ActionButton>
          </div>
          <SearchToolbar value={search} onChange={setSearch} placeholder="Search documents" />
          {search && !matchingDocuments.length && (
            <div className="empty-inline" role="status">
              No documents match “{search}”.
            </div>
          )}
          {/* Matching document cards with download, preview, and delete actions. */}
          <div className="documents-list">
            {matchingDocuments.map((document) => (
              <Card className="document-record-card" key={document._id}>
                <div className="document-record-content">
                  <span className="document-record-type">
                    {document.name.split('.').pop()?.toUpperCase() || 'FILE'}
                  </span>
                  <h3 title={document.name}>{document.name}</h3>
                  <p>
                    {document.applicationId
                      ? `${document.applicationId.jobTitle} · ${document.applicationId.company}`
                      : 'Not linked to an application'}
                  </p>
                  <small>
                    {formatBytes(document.size)} ·{' '}
                    {new Date(document.createdAt).toLocaleDateString()}
                  </small>
                </div>
                <div className="document-record-actions">
                  <a
                    href={documentDeliveryUrl(document._id, true)}
                    aria-label={`Download ${document.name}`}
                  >
                    <Download size={17} />
                    <span>Download</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setPreviewDocument(document)}
                    aria-label={`View ${document.name}`}
                  >
                    <Eye size={17} />
                    <span>View</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(document)}
                    aria-label={`Delete ${document.name}`}
                  >
                    <Trash2 size={17} />
                    <span>Delete</span>
                  </button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Document deletion confirmation. */}
      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Delete this document?"
        description={`This will permanently delete ${deleteTarget?.name || 'this document'} from your workspace and DevTrack.`}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={remove}
      />
      {/* Add-document dialog using the shared upload form. */}
      <Modal
        open={uploadOpen}
        title="Add documents"
        onClose={() => setUploadOpen(false)}
        className="documents-upload-modal"
      >
        {uploadPanel}
      </Modal>
      {/* File preview dialog for supported images and PDFs. */}
      <Modal
        open={Boolean(previewDocument)}
        title={previewDocument?.name || 'PDF preview'}
        onClose={() => setPreviewDocument(null)}
        className="document-preview-modal"
        footer={
          previewDocument && (
            <a
              className="primary document-preview-download"
              href={documentDeliveryUrl(previewDocument._id, true)}
            >
              Download file
            </a>
          )
        }
      >
        {previewLoading && (
          <div className="document-preview-message" role="status">
            Loading preview…
          </div>
        )}
        {previewError && (
          <div className="document-preview-message document-preview-error" role="alert">
            {previewError}
          </div>
        )}
        {!previewLoading &&
          !previewError &&
          previewUrl &&
          previewDocument?.mimeType === 'application/pdf' && (
            <iframe
              className="document-preview-frame"
              src={previewUrl}
              title={`Preview of ${previewDocument.name}`}
            />
          )}
        {!previewLoading &&
          !previewError &&
          previewUrl &&
          previewDocument?.mimeType.startsWith('image/') && (
            <img className="document-preview-image" src={previewUrl} alt={previewDocument.name} />
          )}
      </Modal>
      {/* Upload progress and completion feedback. */}
      <AnimatePresence>
        {(uploading || uploadComplete) && (
          <motion.div
            className="upload-progress-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="presentation"
          >
            <motion.section
              className="upload-progress-popup glass popup-glass-surface"
              role="dialog"
              aria-modal="true"
              aria-labelledby="upload-progress-title"
              aria-live="polite"
              initial={{ opacity: 0, scale: 0.88, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
            >
              <div
                className={`upload-progress-animation${uploadComplete ? ' is-complete' : ''}`}
                aria-hidden="true"
              >
                {uploadComplete ? (
                  <motion.div
                    initial={{ scale: 0.5, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', stiffness: 240, damping: 16 }}
                  >
                    <CheckCircle2 className="upload-success-icon" size={58} />
                  </motion.div>
                ) : (
                  <>
                    <CloudUpload className="upload-cloud-icon" size={62} />
                    <motion.div
                      className="upload-moving-file"
                      animate={{ y: [18, -9, -9], opacity: [0, 1, 0], scale: [0.8, 1, 0.75] }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                    >
                      <FileText size={22} />
                    </motion.div>
                  </>
                )}
              </div>
              <h2 id="upload-progress-title">
                {uploadComplete ? 'Upload Success' : 'Uploading to DevTrack'}
              </h2>
              <p>{uploadComplete ? uploadedFileName : selectedFile?.name}</p>
              {uploadComplete ? (
                <button
                  type="button"
                  className="primary upload-progress-done"
                  onClick={() => setUploadComplete(false)}
                >
                  Done
                </button>
              ) : (
                <div className="upload-progress-track" aria-label="Upload in progress">
                  <span />
                </div>
              )}
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
