// Document Upload and Management Page
// Document Upload and Management Page
import DocumentUploadCard from '../components/common/DocumentUploadCard';
import { PageHeader } from '../components/common/PageHeader';

// Document library upload and management tools.
export function Documents() {
  return (
    <div>
      {/* Document Library Page Header */}
      <PageHeader
        title="Resume and documents"
        subtitle="Upload and associate documents with applications."
      />
      {/* Document Upload and Management */}
      <DocumentUploadCard />
    </div>
  );
}
