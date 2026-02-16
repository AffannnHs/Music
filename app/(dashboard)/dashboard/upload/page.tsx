import { UploadForm } from '@/components/UploadForm'

export default function AdminUploadPage() {
  return (
    <div className="space-y-4">
      <div>
        <div className="text-lg font-semibold text-foreground">Upload</div>
        <div className="mt-1 text-sm text-muted">Convert dari YouTube ke MP3, simpan ke storage + DB.</div>
      </div>
      <UploadForm />
    </div>
  )
}
