import UploadForm from '@/components/UploadForm';
export default function Upload() {
  return (<div className="mx-auto max-w-xl"><h1 className="h-display text-3xl">PDF se test banao</h1>
    <p className="mb-5 mt-1 text-sm text-mute">PDF upload karo. Questions, options, diagrams aur equations extract hote hain (scanned PDF par OCR). Extract hone ke baad draft test banta hai — publish se pehle har question aur answer-key tumhe verify karni hogi.</p><UploadForm /></div>);
}
